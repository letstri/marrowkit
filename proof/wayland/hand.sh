#!/bin/sh
# Moves the compositor's own pointer: "move x y", "down" or "up".
if [ -p /tmp/hand ]; then echo "$*" >/tmp/hand; else
    case $1 in move) DISPLAY=:99 xdotool mousemove "$2" "$3" ;; *) DISPLAY=:99 xdotool "mouse$1" 1 ;; esac
fi
