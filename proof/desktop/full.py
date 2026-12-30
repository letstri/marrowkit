"""Gives the window $1 the full screen, as the desktop's own key does: xdotool has no word for it everywhere."""

import ctypes
import sys

x = ctypes.CDLL("libX11.so.6")
x.XOpenDisplay.restype = ctypes.c_void_p
x.XDefaultRootWindow.argtypes = [ctypes.c_void_p]
x.XDefaultRootWindow.restype = ctypes.c_ulong
x.XInternAtom.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int]
x.XInternAtom.restype = ctypes.c_ulong
x.XSendEvent.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_int, ctypes.c_long, ctypes.c_void_p]
x.XCloseDisplay.argtypes = [ctypes.c_void_p]


class Message(ctypes.Structure):
    _fields_ = [("type", ctypes.c_int), ("serial", ctypes.c_ulong), ("sent", ctypes.c_int), ("display", ctypes.c_void_p), ("window", ctypes.c_ulong), ("kind", ctypes.c_ulong), ("format", ctypes.c_int), ("data", ctypes.c_long * 5), ("room", ctypes.c_long * 12)]


d = x.XOpenDisplay(None)
name = lambda n: x.XInternAtom(d, n, 0)
# 33 is a message, 1 adds a state, and the 2 at the end says that a pager asks.
m = Message(33, 0, 1, d, int(sys.argv[1]), name(b"_NET_WM_STATE"), 32, (1, name(b"_NET_WM_STATE_FULLSCREEN"), 0, 2, 0))
x.XSendEvent(d, x.XDefaultRootWindow(d), 0, 0x180000, ctypes.byref(m))
x.XCloseDisplay(d)
