"""A hand for GNOME's compositor, which takes a pointer from no program but by its own remote control. It reads "move x y", "down"
and "up", a line each, from the pipe $1. The first move goes to the corner, since it only knows how far."""

import os
import sys

from gi.repository import Gio, GLib

bus = Gio.bus_get_sync(Gio.BusType.SESSION)
NAME = "org.gnome.Mutter.RemoteDesktop"


def ask(path, face, member, about=None):
    return bus.call_sync(NAME, path, face, member, about, None, 0, 5000, None)


(session,) = ask("/org/gnome/Mutter/RemoteDesktop", NAME, "CreateSession")
ask(session, NAME + ".Session", "Start")
at = [0, 0]


def by(x, y):
    ask(session, NAME + ".Session", "NotifyPointerMotionRelative", GLib.Variant("(dd)", (x, y)))


by(-9000, -9000)
print("ready", flush=True)
while True:
    with open(sys.argv[1]) as lines:
        for line in lines:
            word, *rest = line.split()
            if word == "move":
                x, y = map(int, rest)
                by(x - at[0], y - at[1])
                at[:] = [x, y]
            else:
                # 272 is the left button.
                ask(session, NAME + ".Session", "NotifyPointerButton", GLib.Variant("(ib)", (272, word == "down")))
