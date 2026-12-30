---
title: Windows
line: A window opens where it was left, asks before it closes, and can have a title bar of your own.
section: The system
order: 51
---

## Where it was

`frame` says where the window was when the app was last used. Give it the size for the first time:

```blood file=examples/everything/main.blood line="let at = a.system.frame"
```

Hand the answer to the window you open. Everything else is done for you: the place is kept as the window moves, and full screen comes back. A place on a display that is gone is not used.

## Ask before it closes

A window can send a message instead of closing: `ui`'s own `on_close`, which `run_each` turns on with `RunOpts { ask_close: true }` and hands to `update` as `CloseAsked`. What you answer is yours:

```blood file=examples/everything/app.blood region=close
```

`edited` puts the Mac's dot in the red button while there is something to save. What a window is, you say all at once, each time a part of it changes:

```blood file=examples/everything/calls.blood region=the_window
```

`top` keeps it above the windows of other apps.

## A title bar of your own

Open the system with `native.open(ID, true)`, say that the bar is yours, and draw it with the [title bar](/components/title-bar) of the components:

```blood file=examples/everything/calls.blood region=own_bar
```

On a Mac its own three buttons then stand in your bar, where you say. Linux gives none, and `system.look(WINDOW).buttons` tells you to draw them. With `.Bare` you draw them on a Mac too.

```blood file=examples/everything/draw.blood line="title_bar(mut v"
```

Each press is a message of yours, and `act` does it to the window:

```blood file=examples/everything/draw.blood region=bar
```

```blood file=examples/everything/system.blood line=".Bar { act }"
```

| `act` | What the window does |
|---|---|
| `.Drag` | goes with the pointer until the button is let go |
| `.DoubleClick` | what the person chose in System Settings for a title bar; on Linux it fills the screen |
| `.Minimise`, `.Zoom`, `.FullScreen` | the last two also go back |
| `.Close` | as its close button does, so an app that asks first is asked |
| `.Front` | comes to the front, and the app with it |

`system.look(WINDOW)` says how the window is now: whether it has the keyboard, is zoomed or in full screen, and how much room the system's buttons take. `update` hears `Changed` when that is another.

An app with several windows gives each an id of its own and names them all in `turn`.

## On Linux

The size is kept. The place is the desktop's to choose. The dot does nothing.

The rest works through X11, which every usual desktop still takes: an app that draws its own bar has its windows opened that way, and so does every app on GNOME, which otherwise gives them no bar at all. On a desktop with Wayland alone your app cannot move, minimise or zoom its window, and `update` hears `Unavailable`: use the system's bar there. Full screen and closing still work, with `cmds.fullscreen()` and `cmds.quit()`.
