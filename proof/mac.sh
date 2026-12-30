#!/bin/sh
# Proves on this Mac what `native` does with a keychain and the menu bar, which the gate leaves alone. The secrets go into a
# keychain file made for it and thrown away, where another app has left one before. What macOS does between two ad hoc builds
# of one app, which `keep_secret` rests on, is asked with a small program built twice. The icon takes its place in the menu bar for a moment,
# clear. The person's own keychain is not touched. Apart from the gate:
#
#   sh proof/mac.sh
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
NATIVE_KEYCHAIN="$tmp/proof.keychain-db"
export NATIVE_KEYCHAIN
security create-keychain -p proof "$NATIVE_KEYCHAIN"
trap 'security delete-keychain "$NATIVE_KEYCHAIN"; rm -rf "$tmp"' EXIT
security unlock-keychain -p proof "$NATIVE_KEYCHAIN"
id=com.marrowkit.native.test
security add-generic-password -s "$id" -a planted -w theirs -T /usr/bin/true "$NATIVE_KEYCHAIN"
NATIVE_TRAY="$PWD/examples/everything/tray.png" blood test native --timeout=60 --show-output >"$tmp/said" 2>&1 || { cat "$tmp/said"; exit 1; }
cat "$tmp/said"
grep -q "another app's was refused" "$tmp/said" || { echo "mac: another app's secret was not refused" >&2; exit 1; }
echo "mac: another app's secret is refused and left alone"
cat >"$tmp/app.m" <<'END'
#import <Foundation/Foundation.h>
#import <Security/Security.h>
int main(int n, char **a) {
    SecKeychainRef k = 0;
    SecKeychainOpen(a[1], &k);
    SecKeychainSetUserInteractionAllowed(false);
    NSMutableDictionary *q = [@{(id)kSecClass: (id)kSecClassGenericPassword, (id)kSecAttrService: @"two builds", (id)kSecAttrAccount: @"a"} mutableCopy];
    NSMutableDictionary *add = [q mutableCopy];
    add[(id)kSecUseKeychain] = (__bridge id)k;
    add[(id)kSecValueData] = [@BUILD dataUsingEncoding:NSUTF8StringEncoding];
    q[(id)kSecMatchSearchList] = @[(__bridge id)k];
    NSMutableDictionary *read = [q mutableCopy];
    read[(id)kSecReturnData] = @YES;
    CFTypeRef got = 0;
    printf("%d ", (int)SecItemCopyMatching((__bridge CFDictionaryRef)read, &got));
    printf("%d ", (int)SecItemDelete((__bridge CFDictionaryRef)q));
    printf("%d\n", (int)SecItemAdd((__bridge CFDictionaryRef)add, 0));
}
END
# The tests left it locked.
security unlock-keychain -p proof "$NATIVE_KEYCHAIN"
for build in one two; do
    rm -f "$tmp/app"
    cc -w -fobjc-arc -DBUILD="\"$build\"" -framework Foundation -framework Security "$tmp/app.m" -o "$tmp/app"
    "$tmp/app" "$NATIVE_KEYCHAIN" >"$tmp/$build"
done
# There was none (-25300), and it was kept; the next build may not read it (-25293), but drops it and keeps it anew.
[ "$(cat "$tmp/one" "$tmp/two" | tr '\n' ' ')" = "-25300 -25300 0 -25293 0 0 " ] || { echo "mac: two builds of one app: $(cat "$tmp/one" "$tmp/two")" >&2; exit 1; }
echo "mac: what an earlier ad hoc build kept is not read by the next one, which keeps it anew"
