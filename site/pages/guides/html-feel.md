---
title: Behaving like a page
line: What a browser does for a page by itself, and a window must be given: focus, layers, selection, scroll.
section: Guides
order: 21
---

Blood's `ui` draws and lays out. What people expect of a page beside that is behaviour, and a browser
does most of it without being asked. On the desktop [prim](/packages/prim) does it, with no look of its
own. On the web there is nothing to do: the browser and UI SDK have it.

| | On the desktop | On the web |
|---|---|---|
| A ring for the keyboard and none for a press | `prim.Root` | `:focus-visible` |
| The keyboard back where it was when a menu closes | `prim.Root`, from the list of layers | UI SDK |
| Escape and a press outside close the innermost layer | the same list | UI SDK |
| Selecting text by letter, word and paragraph | `prim.reads`, `prim.Selection` | the browser |
| Arrows inside a group, one Tab stop | `prim.rove` | UI SDK |
| A panel under its button, flipped when there is no room | `prim.place_at` | UI SDK |
| Where a scroll was left | `prim.Scrolls` | the browser, the Router |

## Three places

The app connects it by a value in its state, one call in `draw` and one after each frame, because `ui`
has no hook after layout. In the tasks example the value is `root`; the call in `draw` comes first in the
window, with the toasts, the tooltip and the ring last:

```blood file=examples/tasks/app/shell.blood region=draw
```

And after each frame, in the window's loop:

```blood file=examples/tasks/app/main.blood line="// Let prim read the frame" to="r.set_idle_wait_ms"
```

## Layers

What is open over the window is one list, outermost first. A menu or a dialog that is in it closes on
Escape and on a press outside, and gives the keyboard back to what opened it. The kit's first program
has one:

```blood file=desktop/kit/README.md line="/// What is open over the window" to="}"
```

## Held by a test

One line walks a view as a person with a keyboard and a pointer would, and fails with a line for each
thing a page would not do: a control that is two Tab stops, a ring after a press, a press let go away
that still acts. [Testing](/guides/testing) has it, and [prim](/packages/prim) says what is read from
`ui` to do all this and what an upgrade of Blood could break.
