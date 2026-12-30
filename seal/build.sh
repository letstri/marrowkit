#!/bin/sh
# marrow-seal for Linux, x64 and arm64, built in Docker on Ubuntu 22.04, so that it runs on glibc 2.35 and newer: Debian 12 and after.
#
#   sh seal/build.sh <out folder> [x64 | arm64]    leaves marrow-seal-linux-x64 and marrow-seal-linux-arm64 there, or one
#
# The one that is not this machine's own processor is built in an emulator. Nothing of a project goes in: only the packages
# marrow and update, and seal's own main.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd -P)
[ $# -gt 0 ] || { sed -n '2,7p' "$0"; exit 2; }
mkdir -p "$1"
out=$(cd "$1" && pwd -P)
shift
[ $# -gt 0 ] || set -- x64 arm64
blood=$(sed -n 's/.*toolchain: "\([^"]*\)".*/\1/p' "$root/workspace.blood")
cd "$root"
for arch in "$@"; do
  case $arch in x64) platform=linux/amd64 ;; arm64) platform=linux/arm64 ;; *) echo "no processor $arch: x64, arm64" >&2; exit 2 ;; esac
  { echo seal/Dockerfile; echo install.sh; find marrow update valid seal -name '*.blood' ! -name '*_tests.blood'; } |
    COPYFILE_DISABLE=1 tar --no-xattrs -cf - -T - |
    docker build --progress plain --platform "$platform" -f seal/Dockerfile --build-arg BLOOD="$blood" --build-arg NAME="marrow-seal-linux-$arch" --output "type=local,dest=$out" -
done
cd "$out"
if command -v sha256sum > /dev/null; then sum=sha256sum; else sum="shasum -a 256"; fi
for arch in "$@"; do
  $sum "marrow-seal-linux-$arch"
  echo "$(wc -c < "marrow-seal-linux-$arch" | tr -d ' ') bytes"
done
