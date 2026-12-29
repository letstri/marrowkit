#!/bin/sh
# The macOS app made on Linux, and everything a Mac has to say of it. Run on a Mac with Docker, apart from check.sh, since it
# takes minutes:
#
#   sh proof/elsewhere.sh <parts.tar.gz>
#   sh proof/elsewhere.sh <parts.tar.gz> --platform linux/amd64    on another processor, emulated where the machine has none
#
# The parts are what mac/pack.ts made. The stand-in app is made, signed and packaged by marrow in a container; then this Mac's
# own tools read it back (proof/ship.ts), and copies of it update themselves from what Linux made to what Linux made, to what
# this Mac's codesign signed and back (proof/update.ts). Nothing is asked of a real maker's certificate or of the notary.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd -P)
[ $# -gt 0 ] && [ -f "$1" ] || { sed -n '2,8p' "$0"; exit 2; }
parts=$(cd "$(dirname "$1")" && pwd -P)/$(basename "$1")
[ "${2:-}" != --platform ] || export DOCKER_DEFAULT_PLATFORM="$3"
work=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
image=mac-on-linux-proof${DOCKER_DEFAULT_PLATFORM:+:$(echo "$DOCKER_DEFAULT_PLATFORM" | tr / -)}
cache=$(echo "$image" | tr : -)-cache
mkdir "$work/image"
cp "$root/proof/elsewhere/Dockerfile" "$root/install.sh" "$work/image/"
docker build -q -t "$image" --build-arg BLOOD="$(sed -n 's/.*toolchain: "\([^"]*\)".*/\1/p' "$root/workspace.blood")" "$work/image" > /dev/null
# The way in: the proof's own folder is the same one on both sides, and what marrow keeps stays between two runs.
cat > "$work/in" <<IN
tmp=\$1 dir=\$2
shift 2
exec docker run --rm --name "mac-on-linux-proof-\$\$" -v "\$tmp:\$tmp" -v "$parts:/parts.tar.gz:ro" -v "$cache:/root/.cache" -e APPLE_CERTIFICATE -e APPLE_CERTIFICATE_PASSWORD -e MARROW_PARTS=/parts.tar.gz -w "\$dir" "$image" "\$@"
IN
export MARROW_PROOF_LINUX="$work/in"
cd "$root"
node proof/ship.ts
node proof/update.ts
docker volume rm "$cache" > /dev/null
echo "elsewhere: ok"
