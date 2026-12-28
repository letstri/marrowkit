---
title: Your first app
line: The app Install makes keeps tasks. What it decides is apart from how it looks, so most of its tests need no window.
section: Start
order: 3
---

## The core: what the app keeps and does

`core.blood` names no window and no colour. What can happen is one enum, and one function changes anything:

```blood file=examples/tasks/core.blood region=Act
```

```blood file=examples/tasks/core.blood region=Core.take
```

What it cannot do itself it returns:

```blood file=examples/tasks/core.blood region=Effect
```

## A screen: what is shown

A screen takes what to show and calls the kit. A control's message is an option: `.Some(message)` acts, `.None` is disabled.

```blood file=examples/tasks/screens.blood region=one_screen
```

## The window: where the app is, focus, toasts

```blood file=examples/tasks/app.blood region=App
```

The sidebar, the command menu and a task's own menu are in `panels.blood`. An app that wants none leaves it out.

## A test, with no window

```blood file=examples/tasks/core_tests.blood region="what is typed is added as a task, kept and said"
```

[Testing an app](/packages/probe) presses and types in the window too.
