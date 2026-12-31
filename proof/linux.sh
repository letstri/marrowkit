#!/bin/sh
# marrow and update on Linux, proved in containers: apart from check.sh, since it takes minutes and Docker.
#
#   sh proof/linux.sh                   on this machine's own processor
#   sh proof/linux.sh --platform linux/amd64    on another, emulated where the machine has none
#   sh proof/linux.sh --pictures <folder>       and keep the pictures of the windows there
#
# A stand-in app is released, signed, installed and updated from a host on 127.0.0.1, and all that is done to fool it is
# refused; then the tasks example is released, and its .deb and AppImage are opened under a virtual display on systems with nothing
# of its own. Everything stands in containers and an image of this script's own, which it removes but for the image.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd -P)
platform="" pictures=""
while [ $# -gt 0 ]; do
  case $1 in
    --platform) platform=$2; shift 2 ;;
    --pictures) mkdir -p "$2"; pictures=$(cd "$2" && pwd -P); shift 2 ;;
    *) sed -n '2,8p' "$0"; exit 2 ;;
  esac
done
work=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
# Docker's own word for the processor of all that follows.
[ -z "$platform" ] || export DOCKER_DEFAULT_PLATFORM="$platform"
name=marrow-proof-linux
image=$name${platform:+:$(echo "$platform" | tr / -)}
blood=$(sed -n 's/.*toolchain: "\([^"]*\)".*/\1/p' "$root/workspace.blood")
# An AppImage mounts itself, which a container is let do by these.
mounts="--device /dev/fuse --cap-add SYS_ADMIN --security-opt apparmor=unconfined"

mkdir "$work/image" "$work/out"
# On Linux the folder keeps its owner in the container too, where another user reads it.
chmod 755 "$work"; chmod 777 "$work/out"
cp "$root/proof/linux/Dockerfile" "$root/install.sh" "$work/image/"
awk '/^const LINUX_TOOLS/ { on = 1; sub(/.*r#"/, "") } on && /^"#/ { exit } on' "$root/marrow/scripts.blood" > "$work/image/install-linux.sh"
echo "linux: the machine it is built on: Ubuntu 22.04, Blood $blood"
docker build -q -t "$image" --build-arg BLOOD="$blood" "$work/image" > /dev/null
# Of the site only what the kit's archive is made with.
(cd "$root" && { git ls-files -co --exclude-standard | grep -v '^site/'; git ls-files site/gen site/desk site/package.json; } | COPYFILE_DISABLE=1 tar --no-xattrs -cf "$work/tree.tar" -T -)

inside() { docker run --rm -i $mounts --tmpfs /other-disk:mode=1777,exec -v "$work:/work" "$image" sh -euc "mkdir ~/tree; cd ~/tree; tar -xf /work/tree.tar; $1"; }
echo "linux: a stand-in released, signed and installed, and all that is done to stop its updates or to fool them"
inside 'xvfb-run -a node proof/linux.ts'
echo "linux: ./marrow tools, on a system that has a compiler and no more"
docker run --rm -i -v "$work/tree.tar:/tree.tar:ro" ${platform:+--platform "$platform"} ubuntu:24.04 sh -euc '
  apt-get update -q > /dev/null; DEBIAN_FRONTEND=noninteractive apt-get install -qy --no-install-recommends ca-certificates clang curl git libc6-dev lld xz-utils > /dev/null
  mkdir /tree; cd /tree; tar -xf /tree.tar
  sh install.sh --version "$0" > /dev/null; export PATH=$HOME/.blood/bin:$PATH
  cd examples/tasks; blood pkg fetch > /dev/null
  ./marrow tools > /log 2>&1 || { tail -30 /log; exit 1; }
  grep -q "^lacking: .*patchelf" /log
  [ "$(./marrow tools | tail -1)" = "everything is there" ]
  ./marrow tools --for macos > /log 2>&1 || { tail -30 /log; exit 1; }
  [ "$(./marrow tools --for macos | tail -1)" = "everything is there" ]' "$blood"
echo "linux: each template of marrow new, checked, tested and built"
inside 'git init -q; git add -A; git -c user.name=proof -c user.email= commit -qm tree; node proof/templates.ts "file://$PWD" "$(git rev-parse HEAD)"'
echo "linux: the tasks example, an AppImage and a .deb"
inside 'cd examples/tasks; blood pkg fetch > /dev/null; ./marrow key > /dev/null; ./marrow build > /work/out/log 2>&1 || { tail -40 /work/out/log; exit 1; }; cp dist/*.AppImage dist/*.deb dist/*.json dist/*.sig /work/out/'
for system in debian:12 ubuntu:22.04 ubuntu:24.04; do
  for kind in deb appimage; do
    file=$(cd "$work/out" && ls | grep -i "\.$kind$")
    docker run --rm $mounts -v "$work/out:/out" -v "$root/proof/linux/open.sh:/open.sh:ro" "$system" sh /open.sh "$kind" "/out/$file" "/out/$(echo "$system" | tr : -)-$kind.png" tasks "$([ "$system" != debian:12 ] || echo too-old)" > "$work/said"
    echo "linux: $system opens the $kind: $(tail -1 "$work/said")"
  done
done
for system in fedora:43; do
  file=$(cd "$work/out" && ls | grep AppImage)
  docker run --rm $mounts -v "$work/out:/out" -v "$root/proof/linux/open.sh:/open.sh:ro" "$system" sh /open.sh appimage "/out/$file" "/out/$(echo "$system" | tr : -)-appimage.png" tasks > "$work/said"
  echo "linux: $system opens the appimage: $(tail -1 "$work/said")"
done
[ -z "$pictures" ] || cp "$work"/out/*.png "$pictures/"
echo "linux: ok"