"""A Linux desktop with nobody at it: every service `native` speaks to, which writes down what it was
asked and answers as a person would. It says "ready" once it is there."""

import os
import sys

import dbus
import dbus.service
from dbus.mainloop.glib import DBusGMainLoop
from gi.repository import GLib

DBusGMainLoop(set_as_default=True)
person, machine = dbus.SessionBus(), dbus.SystemBus()
heard = open(sys.argv[1], "w", buffering=1)
PORTAL = "org.freedesktop.portal."
DESKTOP = "/org/freedesktop/portal/desktop"
APP = "com.example.notes"
state = {"dark": 0, "battery": False, "network": 70, "handles": 0, "contrast": 0}


def plain(v):
    if isinstance(v, dbus.ByteArray):
        return bytes(v)
    if isinstance(v, dict):
        return {str(k): plain(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [plain(x) for x in v]
    if isinstance(v, dbus.Boolean):
        return bool(v)
    if isinstance(v, int):
        return int(v)
    return float(v) if isinstance(v, float) else str(v)


def note(what, *about):
    heard.write(what + " " + repr([plain(a) for a in about]) + "\n")


def soon(f, *a, after=30):
    GLib.timeout_add(after, lambda: (f(*a), False)[1])


def tell(bus, path, face, member, types, *args):
    m = dbus.lowlevel.SignalMessage(path, face, member)
    m.append(signature=types, *args)
    bus.send_message(m)


def asked(code, about):
    state["handles"] += 1
    handle = f"{DESKTOP}/request/me/{state['handles']}"
    soon(tell, person, handle, PORTAL + "Request", "Response", "ua{sv}", dbus.UInt32(code), about)
    return dbus.ObjectPath(handle)


def method(face, takes, gives):
    return dbus.service.method(face, in_signature=takes, out_signature=gives)


class Notifications(dbus.service.Object):
    count = 0

    @method("org.freedesktop.Notifications", "susssasa{sv}i", "u")
    def Notify(self, app, before, icon, title, text, acts, hints, wait):
        note("notify", before, title, text, acts, {k: hints[k] for k in hints})
        self.count = before or self.count + 1
        if title == "Press":
            soon(tell, person, "/org/freedesktop/Notifications", "org.freedesktop.Notifications", "ActionInvoked", "us", dbus.UInt32(self.count), "1")
        return self.count

    @method("org.freedesktop.Notifications", "u", "")
    def CloseNotification(self, n):
        note("close", n)


class Portal(dbus.service.Object):
    @method(PORTAL + "Settings", "as", "a{sa{sv}}")
    def ReadAll(self, names):
        return {"org.freedesktop.appearance": {"color-scheme": dbus.UInt32(state["dark"]), "accent-color": dbus.Struct((1.0, 0.0, 0.2), signature="ddd")}}

    @method(PORTAL + "Settings", "ss", "v")
    def Read(self, space, name):
        # As the portal has it, in one wrapping more than is needed.
        return dbus.UInt32(state["dark" if name == "color-scheme" else name], variant_level=2)

    @method("com.example.Hand", "ss", "")
    def Set(self, name, value):
        """The person changes a setting."""
        state["dark" if name == "color-scheme" else name] = int(value)
        tell(person, DESKTOP, PORTAL + "Settings", "SettingChanged", "ssv", "org.freedesktop.appearance", name, dbus.UInt32(int(value)))

    @method(PORTAL + "FileChooser", "ssa{sv}", "o")
    def OpenFile(self, parent, title, how):
        note("open", title, how)
        return asked(0, dbus.Dictionary({"uris": dbus.Array(["file:///home/me/a%20b.md", "file:///home/me/c.md"], "s")}, "sv"))

    @method(PORTAL + "FileChooser", "ssa{sv}", "o")
    def SaveFile(self, parent, title, how):
        note("save", how)
        return asked(1, dbus.Dictionary({}, "sv"))

    @method(PORTAL + "OpenURI", "ssa{sv}", "o")
    def OpenURI(self, parent, uri, how):
        note("browse", uri)
        return asked(0, dbus.Dictionary({}, "sv"))

    @method(PORTAL + "Inhibit", "sua{sv}", "o")
    def Inhibit(self, window, what, how):
        note("inhibit", what, how)
        request = Request(person, f"{DESKTOP}/request/me/awake")
        return dbus.ObjectPath(request._object_path)

    @method(PORTAL + "Secret", "ha{sv}", "o")
    def RetrieveSecret(self, fd, how):
        note("own secret")
        with os.fdopen(fd.take(), "wb") as pipe:
            pipe.write(b"an app's own secret, sixty-four bytes of it".ljust(64, b"."))
        return asked(0, dbus.Dictionary({}, "sv"))

    @method(PORTAL + "GlobalShortcuts", "a{sv}", "o")
    def CreateSession(self, how):
        return asked(0, dbus.Dictionary({"session_handle": f"{DESKTOP}/session/me/1"}, "sv"))

    @method(PORTAL + "GlobalShortcuts", "oa(sa{sv})sa{sv}", "o")
    def BindShortcuts(self, session, keys, parent, how):
        note("shortcuts", keys)
        soon(tell, person, DESKTOP, PORTAL + "GlobalShortcuts", "Activated", "osta{sv}", session, keys[0][0], dbus.UInt64(1), dbus.Dictionary({}, "sv"), after=80)
        return asked(0, dbus.Dictionary({}, "sv"))


class Request(dbus.service.Object):
    @method(PORTAL + "Request", "", "")
    def Close(self):
        note("sleep again")


class Files(dbus.service.Object):
    @method("org.freedesktop.FileManager1", "ass", "")
    def ShowItems(self, uris, startup):
        note("reveal", uris)


class Watcher(dbus.service.Object):
    """The tray: it reads the app's icon and menu as a panel does, and chooses the second item, then presses the icon."""

    @method("org.kde.StatusNotifierWatcher", "s", "")
    def RegisterStatusNotifierItem(self, who):
        icon = person.get_object(who, "/StatusNotifierItem", introspect=False)
        menu = person.get_object(who, "/MenuBar", introspect=False)
        failed = lambda e: note("tray failed", str(e))

        def chosen(*_):
            icon.Activate(0, 0, dbus_interface="org.kde.StatusNotifierItem", reply_handler=lambda *a: None, error_handler=failed)

        def drawn(revision, tree):
            note("menu", tree)
            menu.Event(2, "clicked", "", dbus.UInt32(0), dbus_interface="com.canonical.dbusmenu", reply_handler=chosen, error_handler=failed)

        def read(about):
            note("tray", {k: about[k] for k in ("Title", "IconName", "ItemIsMenu", "Menu", "Status")})
            menu.GetLayout(0, -1, dbus.Array([], "s"), dbus_interface="com.canonical.dbusmenu", reply_handler=drawn, error_handler=failed)

        soon(lambda: icon.GetAll("org.kde.StatusNotifierItem", dbus_interface=dbus.PROPERTIES_IFACE, reply_handler=read, error_handler=failed))

    @method(dbus.PROPERTIES_IFACE, "ss", "v")
    def Get(self, face, name):
        return dbus.Boolean(True)


class Blind(dbus.service.Object):
    """A watcher with no panel to show what it hears of. It stands on the machine's bus, where no app would look for it."""

    @method("org.kde.StatusNotifierWatcher", "s", "")
    def RegisterStatusNotifierItem(self, who):
        pass

    @method(dbus.PROPERTIES_IFACE, "ss", "v")
    def Get(self, face, name):
        return dbus.Boolean(False)


class Machine(dbus.service.Object):
    @method(dbus.PROPERTIES_IFACE, "ss", "v")
    def Get(self, face, name):
        return dbus.Boolean(state["battery"]) if name == "OnBattery" else dbus.UInt32(state["network"])


class Other(dbus.service.Object):
    """Another app that runs already, and what the test asks of the desktop itself."""

    @method("org.freedesktop.Application", "asa{sv}", "")
    def Open(self, uris, about):
        note("other", uris)

    @method("org.freedesktop.Application", "a{sv}", "")
    def Activate(self, about):
        for word in ("dark", "battery"):
            state[word] = 1
        state["network"] = 20
        tell(person, DESKTOP, PORTAL + "Settings", "SettingChanged", "ssv", "org.freedesktop.appearance", "color-scheme", dbus.UInt32(1))
        tell(machine, "/org/freedesktop/login1", "org.freedesktop.login1.Manager", "PrepareForSleep", "b", True)
        tell(machine, "/org/freedesktop/login1", "org.freedesktop.login1.Manager", "PrepareForSleep", "b", False)
        app = person.get_object(APP, "/com/example/notes", introspect=False)
        app.Open(["notes://open/3", "file:///tmp/x%20y.md"], dbus.Dictionary({}, "sv"), dbus_interface="org.freedesktop.Application", reply_handler=lambda *a: note("handed over"), error_handler=lambda e: note("not handed over", str(e)))


names = [dbus.service.BusName(n, b) for n, b in [
    ("org.freedesktop.Notifications", person), ("org.freedesktop.portal.Desktop", person), ("org.freedesktop.FileManager1", person),
    ("org.kde.StatusNotifierWatcher", person), ("org.kde.StatusNotifierWatcher", machine), ("com.example.other", person), ("org.freedesktop.UPower", machine), ("org.freedesktop.NetworkManager", machine)]]
objects = [
    Notifications(person, "/org/freedesktop/Notifications"), Portal(person, DESKTOP), Files(person, "/org/freedesktop/FileManager1"),
    Watcher(person, "/StatusNotifierWatcher"), Blind(machine, "/StatusNotifierWatcher"), Other(person, "/com/example/other"), Machine(machine, "/org/freedesktop/UPower"), Machine(machine, "/org/freedesktop/NetworkManager")]
person.add_signal_receiver(lambda uri, about: note("dock", uri, about), "Update", "com.canonical.Unity.LauncherEntry")
print("ready", flush=True)
GLib.MainLoop().run()
