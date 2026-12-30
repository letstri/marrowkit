#!/bin/sh
# Proves what `native` does on Linux, on a stand-in for a desktop in Docker: a bus for the person and one
# for the machine, the notifications, panels, tray, shortcuts and settings played by proof/desktop/desktop.py,
# and GNOME's own keyring for the secrets; then the example
# `system` in a window under a virtual display. Nothing of this computer is asked. Apart from the gate:
#
#   sh proof/desktop.sh
set -eu
cd "$(dirname "$0")/.."
docker image inspect marrow-proof-linux >/dev/null 2>&1 || { echo 'desktop: it stands on the image sh proof/linux.sh makes: run that first' >&2; exit 1; }
docker build -q -t marrow-proof-desktop proof/desktop >/dev/null
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git ls-files -co --exclude-standard | grep -v '^site/' | COPYFILE_DISABLE=1 tar --no-xattrs -cf "$tmp/tree.tar" -T -
docker run --rm -v "$tmp/tree.tar:/work/tree.tar:ro" marrow-proof-desktop sh -euc '
mkdir -p ~/tree && cd ~/tree && tar -xf /work/tree.tar
export XDG_RUNTIME_DIR=$(mktemp -d)
export DBUS_SESSION_BUS_ADDRESS="unix:path=$XDG_RUNTIME_DIR/bus" DBUS_SYSTEM_BUS_ADDRESS="unix:path=$XDG_RUNTIME_DIR/machine"
for bus in "$DBUS_SESSION_BUS_ADDRESS" "$DBUS_SYSTEM_BUS_ADDRESS"; do dbus-daemon --session --fork --address="$bus" >/dev/null; done
printf test | gnome-keyring-daemon --unlock --components=secrets --daemonize >/dev/null 2>&1
export NATIVE_DESKTOP=$XDG_RUNTIME_DIR/heard
python3 proof/desktop/desktop.py "$NATIVE_DESKTOP" >"$XDG_RUNTIME_DIR/ready" &
for _ in $(seq 100); do grep -q ready "$XDG_RUNTIME_DIR/ready" && break; sleep 0.05; done
grep -q ready "$XDG_RUNTIME_DIR/ready"
blood test native --timeout=60
# The example in a real window. It is handed a file as a second copy would, which only its own turn can answer.
blood pkg fetch >/dev/null
# It finds its fonts from the repository's root.
blood build examples/everything -o "$XDG_RUNTIME_DIR/everything" >/dev/null
xvfb-run -a "$XDG_RUNTIME_DIR/everything" &
for _ in $(seq 100); do gdbus call --session -d org.freedesktop.DBus -o /org/freedesktop/DBus -m org.freedesktop.DBus.NameHasOwner com.example.marrowkit-everything | grep -q true && break; sleep 0.1; done
sleep 1
[ "$(gdbus call --session --timeout 2 -d com.example.marrowkit-everything -o /com/example/marrowkit_everything -m org.freedesktop.Application.Open "[\"file:///tmp/a.md\"]" "{}")" = "()" ] && echo "desktop: the window took a file from another copy"
grep -q "^0 - - 1100 760" ~/.local/share/com.example.marrowkit-everything/windows && echo "desktop: the window is kept as it was"
'
