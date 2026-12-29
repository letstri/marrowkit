#!/bin/sh
# A build packed on this Mac and signed on Linux by marrow-seal, which has nothing of its project, and everything a Mac has to
# say of it. Run on a Mac with Docker, apart from check.sh, since it takes minutes:
#
#   sh proof/seal.sh
#
# The stand-in app is packed here; its bundle is signed, zipped, imaged and announced in a container that has no Blood; then this Mac's
# own tools read it (proof/seal.ts), and copies of it update themselves by those feeds (proof/update.ts). The maker is a
# certificate made here; nothing is asked of a real one or of the notary.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd -P)
work=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
case $(docker version -f '{{.Server.Arch}}') in arm64) arch=arm64 ;; *) arch=x64 ;; esac
sh "$root/seal/build.sh" "$work/bin" $arch > "$work/log" 2>&1 || { cat "$work/log"; exit 1; }
image=marrow-proof-seal
docker build -q -t "$image" "$root/proof/seal" > /dev/null
# The way in: the proof's own folder is the same one on both sides, and rcodesign, fetched once, stays between two steps.
cat > "$work/in" <<IN
tmp=\$1
shift
exec docker run --rm -v "\$tmp:\$tmp" -v "$work/bin/marrow-seal-linux-$arch:/usr/local/bin/marrow-seal:ro" -v "$image-cache:/cache" -w "\$tmp" "$image" "\$@"
IN
export MARROW_PROOF_SEAL="$work/in"
cd "$root"
node proof/seal.ts
node proof/update.ts
docker volume rm "$image-cache" > /dev/null
echo "seal: ok"
