#!/bin/sh
# One desktop, in the container: its compositor with nobody at it, then app.sh inside. $1 is gnome or kde, with -alone where it has
# no XWayland.
set -eu
export XDG_RUNTIME_DIR=/tmp/run LANG=C.UTF-8 LIBGL_ALWAYS_SOFTWARE=1
mkdir -p -m 700 "$XDG_RUNTIME_DIR"
export DBUS_SESSION_BUS_ADDRESS="unix:path=$XDG_RUNTIME_DIR/bus"
dbus-daemon --session --fork --address="$DBUS_SESSION_BUS_ADDRESS" >/dev/null
export ON="$1" HAND=/tree/proof/wayland/hand.sh
case $1 in
gnome*)
    export XDG_CURRENT_DESKTOP=GNOME
    [ "$1" = gnome ] && x='' || x=--no-x11
    mkfifo /tmp/hand
    mutter --headless --wayland --virtual-monitor 1600x1200 $x -- sh /tree/proof/wayland/app.sh >/tmp/log 2>&1 & ;;
*)
    # It stands in a window of an X11 display, whose pointer is its own.
    export XDG_CURRENT_DESKTOP=KDE
    [ "$1" = kde ] && x=--xwayland || x=''
    Xvfb :99 -screen 0 1600x1200x24 >/dev/null 2>&1 &
    for _ in $(seq 100); do DISPLAY=:99 xdpyinfo >/dev/null 2>&1 && break; sleep 0.05; done
    kwin_wayland --x11-display :99 --width 1600 --height 1200 $x -- sh /tree/proof/wayland/app.sh >/tmp/log 2>&1 & ;;
esac
for _ in $(seq 900); do [ -e /tmp/came ] && break; sleep 0.1; done
[ ! -e /tmp/said ] || sed "s/^/$1: /" /tmp/said
[ "$(cat /tmp/came 2>/dev/null)" = 0 ] || { tail -20 /tmp/log; echo "$1: failed" >&2; exit 1; }
