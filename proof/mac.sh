#!/bin/sh
# Proves on this Mac what `native` does with a keychain and the menu bar, which the gate leaves alone: secrets go into a
# keychain file made for it and thrown away, by two programs in turn, as two builds of an app are; and the icon takes its
# place in the menu bar for a moment, clear. The person's own keychain is not touched. Apart from the gate:
#
#   sh proof/mac.sh
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
NATIVE_KEYCHAIN="$tmp/proof.keychain-db"
export NATIVE_KEYCHAIN
security create-keychain -p proof "$NATIVE_KEYCHAIN"
trap 'security delete-keychain "$NATIVE_KEYCHAIN"; rm -rf "$tmp"' EXIT
open_it() { security unlock-keychain -p proof "$NATIVE_KEYCHAIN"; }
# Two sets of tests are two programs, each signed ad hoc by its own contents.
open_it; blood test native/mac_tests.blood --timeout=60
open_it; NATIVE_TRAY="$PWD/examples/everything/tray.png" blood test native --timeout=60 --show-output >"$tmp/second" 2>&1 || { cat "$tmp/second"; exit 1; }
cat "$tmp/second"
grep -q 'kept by another build' "$tmp/second" || { echo 'mac: the second program was not another one' >&2; exit 1; }
echo 'mac: what an earlier build kept is refused, and kept anew'
