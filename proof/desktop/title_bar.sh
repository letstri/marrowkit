#!/bin/sh
# A person at the title bar the example draws itself: they drag it, double click it, take the window by its corner and press
# its buttons. What came of it is read from the display, not from the app. $1 is the app's process.
set -eu
win=$(xdotool search --onlyvisible --pid "$1" | tail -1)
[ -n "$win" ] || { echo 'title bar: there is no window' >&2; exit 1; }

# "x y w h" of the window.
place() { xdotool getwindowgeometry --shell "$win" | sed -n 's/^\(X\|Y\|WIDTH\|HEIGHT\)=//p' | tr '\n' ' ' | sed 's/ $//'; }
state() { xprop -id "$win" _NET_WM_STATE WM_STATE; }
# until <what> <command...>: the command holds within three seconds.
until_it() { what=$1; shift; for _ in $(seq 60); do if "$@"; then echo "title bar: $what"; return; fi; sleep 0.05; done; echo "title bar: not so: $what: $(place) $(state)" >&2; exit 1; }
# drag <from x> <from y> <by x> <by y>, in steps as a hand does.
drag() {
    xdotool mousemove "$1" "$2"; sleep 0.2; xdotool mousedown 1; sleep 0.2
    for i in 1 2 3 4 5 6 7 8 9 10; do xdotool mousemove $(($1 + $3 * i / 10)) $(($2 + $4 * i / 10)); sleep 0.03; done
    sleep 0.2; xdotool mouseup 1
}
is_at() { [ "$(place)" = "$1" ]; }
has() { state | grep -q "$1"; }
lacks() { ! has "$1"; }

xprop -id "$win" _MOTIF_WM_HINTS | grep -q '0x2, 0x0, 0x0' || { echo 'title bar: the desktop still draws its own' >&2; exit 1; }
xdotool windowmove --sync "$win" 100 100
until_it 'the window stands where it was put' is_at '100 100 1100 760'
drag 500 120 90 60
until_it 'it went with the pointer' is_at '190 160 1100 760'
drag 1288 918 50 40
until_it 'its corner makes it larger' is_at '190 160 1150 800'
xdotool mousemove 600 180 click --repeat 2 --delay 80 1
until_it 'a double click fills the screen' has MAXIMIZED_VERT
drag 800 20 60 200
until_it 'dragged, it is itself again' lacks MAXIMIZED
until_it 'and as large as before' sh -c "xdotool getwindowgeometry $win | grep -q 1150x800"
press() { set -- "$1" $(place); xdotool mousemove $(($2 + $4 - $1)) $(($3 + 20)); sleep 0.3; xdotool click 1; }
# The three stand at the end, 26 points apart: close, maximise, minimise from the right.
press 44
until_it 'its middle button fills the screen' has MAXIMIZED_VERT
press 44
until_it 'and gives its size back' lacks MAXIMIZED
press 70
until_it 'its first button minimises it' has Iconic
gdbus call --session -d com.example.marrowkit-everything -o /com/example/marrowkit_everything -m org.freedesktop.Application.Activate "{}" >/dev/null
until_it 'opened again, it comes back' has Normal
sleep 0.5
press 18
gone() { ! kill -0 "$1" 2>/dev/null || [ "$(sed 's/.*) //' "/proc/$1/stat" | cut -c1)" = Z ]; }
until_it 'its last button closes the app' gone "$1"
