---
title: Menus and the tray
line: The menu bar, a menu under the pointer, and an icon by the clock, all made of the same items.
section: Native
order: 52
---

Each example asks `a.system`, the system in your app's state: [Native](/system#ask-from-a-button) puts it there.

## The items

An item has a title, a shortcut and the message it sends. One with a `depth` belongs to the submenu above it:

```blood file=examples/everything/calls.blood region=things
```

## The menu bar

```blood file=examples/everything/calls.blood region=menu_bar
```

Your menus stand between the ones every Mac app has: the app's own, Edit with Copy and Paste, Window. You do not write those. Call `menus` again when an item changes, as when it gets a check mark.

Keys the window has too come from its one table: `hotkeys.text(a.keys.of(action))` is the form a menu takes. See [Shortcuts](/packages/hotkeys).

## A menu under the pointer

The components have a [context menu](/components/context-menu): it looks like your app and works on every system. It is the one to use.

`popup` is the Mac's own menu. Take it only where it has to be that: it may be larger than your window, and it looks like the menus of other Mac apps.

```blood file=examples/everything/calls.blood region=menu_at_the_pointer
```

One message comes: the item's, or `closed` when nothing was chosen.

## An icon by the clock

The tray is the row of small icons by the clock. Yours opens a menu of the same items:

```blood file=examples/everything/calls.blood region=show_tray
```

With `press` a click on the icon is a message of its own, and the menu opens on a right click:

```blood file=examples/everything/calls.blood region=press_tray
```

`tray(.None)` takes the icon away. The picture is black with a clear ground, 36 pixels high: a Mac draws its shape in the menu bar's own colour. With neither a picture nor a word it is your app's icon.

A Mac hides an icon that has no room beside the camera, and one the person turned off in System Settings, Menu Bar. It tells your app of neither, so let nothing be reached from the tray alone.

## On Linux

There is no menu bar and no `popup`: use the components [menu](/components/menu) and [context menu](/components/context-menu). The tray works where the desktop has one, as KDE and Ubuntu do. GNOME alone has none: `update` hears `Unavailable` with `tray`, and the icon comes by itself once the person turns on an extension for tray icons (AppIndicator). Until then keep your window open rather than hide it, and offer the same items in it.
