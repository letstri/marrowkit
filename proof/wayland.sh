#!/bin/sh
# Proves the window of an app that draws its own title bar on two real Wayland desktops in Docker, GNOME's compositor and KDE's,
# with a pointer of the compositor's own: what proof/desktop.sh does with X11 alone, through XWayland here. Then the same app where
# there is no X11, which it has to live with. Nothing of this computer is asked. Apart from the gate:
#
#   sh proof/wayland.sh
set -eu
cd "$(dirname "$0")/.."
docker image inspect marrow-proof-linux >/dev/null 2>&1 || { echo 'wayland: it stands on the image sh proof/linux.sh makes: run that first' >&2; exit 1; }
docker build -q -t marrow-proof-wayland proof/wayland >/dev/null
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
chmod 777 "$tmp"
git ls-files -co --exclude-standard | grep -v '^site/' | COPYFILE_DISABLE=1 tar --no-xattrs -cf "$tmp/tree.tar" -T -
docker run --rm -v "$tmp:/out" marrow-proof-linux sh -euc '
mkdir -p ~/tree && cd ~/tree && tar -xf /out/tree.tar
blood pkg fetch >/dev/null
blood build examples/everything -o /tmp/everything >/dev/null
cp /tmp/everything /usr/local/lib/libwgpu_native.so /out/'
# KDE's compositor asks the kernel for a little more than others may, and does not start without it.
for on in gnome kde gnome-alone kde-alone; do
    docker run --rm --cap-add SYS_NICE --tmpfs /tmp/.X11-unix:mode=1777 -v "$tmp:/app:ro" -v "$PWD:/tree:ro" marrow-proof-wayland sh /tree/proof/wayland/desktop.sh "$on"
done
