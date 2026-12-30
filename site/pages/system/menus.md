---
title: Menus and the tray
line: The menu bar, a menu under the pointer, and an icon by the clock, all made of the same items.
section: The system
order: 52
---

An item has a title, a shortcut and the message it sends. One with a `depth` belongs to the submenu above it:

```blood file=examples/everything/calls.blood region=things
```

## The menu bar

```blood file=examples/everything/calls.blood region=menu_bar
```

Your menus stand between the ones every Mac app has: the app's own, Edit with Copy and Paste, Window. You do not write those. Call `menus` again when an item changes, as when it gets a check mark.

Keys the window has too come from its one table: `keys.text(a.keys.of(action))` is the form a menu takes. See [Shortcuts](/packages/keys).

## A context menu

```blood file=examples/everything/calls.blood region=menu_at_the_pointer
```

It opens under the pointer. One message comes: the item's, or `closed` when nothing was chosen.

## The tray

```blood file=examples/everything/calls.blood region=show_tray
```

With `press` a click on the icon is a message of its own, and the menu opens on a right click:

```blood file=examples/everything/calls.blood region=press_tray
```

`no_tray` takes the icon away.

## On Linux

There is no menu bar and no system context menu: use the components [`menu`](/components/menu) and [`context_menu`](/components/context-menu). `std.os.target() is .MacOs` says which to open. The tray works where the desktop has one, as KDE does; GNOME needs an extension for it.
