#!/bin/sh
# Proves on this Mac what `native` does with a keychain and the menu bar, which the gate leaves alone. The secrets go into a
# keychain file made for it and thrown away, where a small program that stands for an earlier build of the app, and one of
# macOS's own that stands for another app, have each left one before. The icon takes its place in the menu bar for a moment,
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
cat >"$tmp/earlier.c" <<'END'
#include <Security/Security.h>
#include <string.h>
int main(int n, char **a) {
    SecKeychainRef k = 0;
    return SecKeychainOpen(a[1], &k) || SecKeychainAddGenericPassword(k, strlen(a[2]), a[2], 4, "left", 3, "old", 0);
}
END
cc -w -framework Security "$tmp/earlier.c" -o "$tmp/earlier"
"$tmp/earlier" "$NATIVE_KEYCHAIN" "$id"
security add-generic-password -s "$id" -a planted -w theirs -T /usr/bin/true "$NATIVE_KEYCHAIN"
NATIVE_TRAY="$PWD/examples/everything/tray.png" blood test native --timeout=60 --show-output >"$tmp/said" 2>&1 || { cat "$tmp/said"; exit 1; }
cat "$tmp/said"
grep -q 'both left by others were refused' "$tmp/said" || { echo 'mac: the secrets left by others were not refused' >&2; exit 1; }
echo "mac: an earlier build's secret is refused and kept anew; another app's is refused and left alone"
