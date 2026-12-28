---
title: Behaviour
line: What people expect of a window without thinking of it, and what gives it to yours: focus, layers, selection, scroll.
section: Behaviour
order: 40
---

Blood's `ui` draws and lays out. The rest of how a window behaves is [prim](/packages/prim)'s, with no look of its own.
Most of it is what people know from a browser, where every page has it.

| | What gives it |
|---|---|
| A ring for the keyboard and none for a press | `prim.Root` |
| The keyboard back where it was when a menu closes | `prim.Root`, from the list of layers |
| Escape and a press outside close the innermost layer | the same list |
| Selecting text by letter, word and paragraph | `prim.reads`, `prim.Selection` |
| Arrows inside a group, one Tab stop | `prim.group`, `prim.current`, `prim.picks` |
| A panel under its button, flipped when there is no room | `prim.place_at` |
| Where a scroll was left | `prim.Scrolls` |

## Three places

The app connects it by a value in its state, one call in `draw` and one after each frame, because `ui`
has no hook after layout. In the tasks example the value is `root`; the call in `draw` comes first in the
window, with the toasts, the tooltip and the ring last:

```blood file=examples/tasks/app.blood region=draw
```

And after each frame, in the window's loop:

```blood file=examples/tasks/main.blood line="// Let prim read the frame" to="r.set_idle_wait_ms"
```

## Layers

What is open over the window is one list, outermost first. What is in it closes on Escape, a menu and a
popover as a press goes down outside them too, and the keyboard goes back to what opened it. Each close says why, so an app can
keep a form with unsaved words open. The kit's first program has one:

```blood file=kit/README.md line="/// What is open over the window" to="}"
```

## Held by a test

One line walks a view as a person with a keyboard and a pointer would, and fails with a line for each
thing that is not as people expect: a control that is two Tab stops, a ring after a press, a press let go away
that still acts. [Testing](/guides/testing) has it, and [prim](/packages/prim) says what is read from
`ui` to do all this and what an upgrade of Blood could break.