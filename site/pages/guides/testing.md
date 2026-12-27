---
title: Testing
line: The core in Blood, the window with probe, the page with Playwright.
section: Guides
order: 26
---

What an app decides is in its core, so most of its tests are there and run once. What a platform adds is
tested on that platform, as a person uses it.

## The core

```blood file=examples/tasks/core/core_tests.blood region="a blank title adds nothing"
```

## The window

[probe](/packages/probe) draws a view with no window. A control is found by its role and its name, as a
screen reader would find it:

```blood file=examples/tasks/app/app_tests.blood region="a task is added by typing its title and pressing Add, or Enter"
```

One call holds the whole view to what a web page does:

```blood file=desktop/probe/README.md fence="namespace myapp"
```

## The page

The kit uses Playwright, in Chromium, WebKit and Firefox, with nothing beside it.

{{include docs/WEB.md#Browser tests}}

## What no test here says

No screen reader was run: roles, names and what is given to a reader are tested, not what one says. No test
opens a real window on the desktop, so how a component looks there is for the eye.
