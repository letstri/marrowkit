---
title: Windows
line: A window opens where it was left, stays on top, and asks before it closes.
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

`mark_edited` puts the Mac's dot in the red button while there is something to save:

```blood file=examples/everything/calls.blood region=mark_edited
```

## Over other apps

```blood file=examples/everything/calls.blood region=keep_on_top
```

## Without a title strip

Open the window with `ui`'s `Toolbar.None` and draw your own strip. Then say where the red button's middle is, from the window's top left. The other two follow it:

```blood file=examples/everything/calls.blood region=move_lights
```

## The rest

`front`, `minimise` and `hide` do that to a window or to the app. An app with several windows gives each an id of its own and names them all in `turn`.

## On Linux

The size is kept. The place is the desktop's to choose, and `top`, `lights`, `edited`, `front`, `minimise` and `hide` do nothing: `ui` hands over no window to do it with.
