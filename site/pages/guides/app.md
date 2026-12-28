---
title: An app's parts
line: A core with no window, screens that compute nothing, and the window around them.
section: Guides
order: 10
---

The app on the home page keeps tasks. It is three parts, and the parts are only a habit: the kit asks for none of
them. They keep what an app decides apart from how it looks, so most of its tests need no window.

## The core

Whatever the app must remember. It names no window, no file and no colour.

```blood file=examples/tasks/core.blood region=Core
```

What can happen is one enum, and one function is the only way anything changes:

```blood file=examples/tasks/core.blood region=Act
```

```blood file=examples/tasks/core.blood region=Core.take
```

What the core cannot do itself it returns: keep these tasks, say this.

```blood file=examples/tasks/core.blood region=Effect
```

For each screen it has a function to everything that screen shows. A screen works nothing out, so whatever it
needs is a field: whether Add can be pressed, what to say when there is nothing.

```blood file=examples/tasks/core.blood region=Core.list
```

## The screens

A screen takes the view, what to show and the theme, and calls the kit. A control takes its message as an option:
`.Some(message)` acts, `.None` is disabled.

```blood file=examples/tasks/screens.blood region=list_screen
```

Every control has a name a screen reader can say. Where the word on it is not enough, there is a function that takes
one: `button_named(.., "Open", "Open ${row.title}", ..)`.

## The window

It holds the core, a history of screens, whether the file has been read, and the value that keeps focus and toasts:

```blood file=examples/tasks/app.blood region=App
```

Navigation is the window's. The rest it gives to the core, and does the effects that come back:

```blood file=examples/tasks/app.blood region=App.act
```

What stands beside a screen or over it, the lists at the side, the command menu, a task's own menu and its calendar, is
in one file of its own, `panels.blood`: a value of `prim` for each, one message and one list of what is open.

```blood file=examples/tasks/panels.blood region=App.panel
```

It draws the frame, and in it the screen the app is at:

```blood file=examples/tasks/app.blood region=draw
```

## A test of the core

```blood file=examples/tasks/core_tests.blood region="what is typed is added as a task, kept and said"
```

[Testing](/guides/testing) has the window's.
