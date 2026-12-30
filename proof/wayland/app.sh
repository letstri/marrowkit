#!/bin/sh
# Inside the desktop: the example opens its window, and hands try its title bar.
(
    set -eu
    [ ! -p /tmp/hand ] || { python3 /tree/proof/wayland/hand.py /tmp/hand & sleep 1; }
    cd /tree
    LD_LIBRARY_PATH=/app /app/everything &
    app=$!
    name() { gdbus call --session -d org.freedesktop.DBus -o /org/freedesktop/DBus -m org.freedesktop.DBus.NameHasOwner com.example.marrowkit-everything; }
    for _ in $(seq 200); do name | grep -q true && break; sleep 0.1; done
    sleep 3
    case $ON in
    *-alone)
        kill -0 "$app"
        [ -z "${DISPLAY:-}" ]
        echo 'the app runs without X11' ;;
    *) sh /tree/proof/desktop/title_bar.sh "$app" ;;
    esac
) >/tmp/said 2>&1
echo $? >/tmp/came
