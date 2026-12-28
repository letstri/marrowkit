---
title: Testing
line: The core as plain functions, and the window with probe.
section: Packages
order: 51
---

What an app decides is in its core, so most of its tests are there and need no window. What the window adds is
tested as a person uses it.

## The core

```blood file=examples/tasks/core_tests.blood region="a blank title adds nothing"
```

## The window

[probe](/packages/probe) draws a view with no window. A control is found by its role and its name, as a
screen reader would find it:

```blood file=examples/tasks/app_tests.blood region="a task is added by typing its title and pressing Add, or Enter"
```

One call holds the whole view to what people expect of the keyboard and the pointer:

```blood file=probe/README.md fence="namespace myapp"
```

## A picture of a frame

[snap](/packages/snap) writes a frame to a file, as every picture on this site was made. The home page's app is
{{figure states}} states of the example, each reached by a press on the one before.

## What no test here says

No screen reader was run: roles, names and what is given to a reader are tested, not what one says. No test
opens a real window, so how a component looks on a screen is for the eye.
