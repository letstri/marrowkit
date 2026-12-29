---
title: A bigger app to start from
line: A task list with a sidebar, a command menu and dates. Copy it whole, or read how it is arranged.
section: Advanced
order: 24
---

## Get it

This is the one place that needs MarrowKit's own repository:

```sh typed=once
git clone https://github.com/wannabespace/marrowkit.git
cd marrowkit
blood pkg fetch
```

```sh typed=step
examples/tasks/marrow new ../todo --name Todo --id com.example.todo
cd ../todo
./marrow dev
```

A task list opens. The new app has the components, every package, `ship.blood` and a workflow for GitHub already.

```text typed=tree
main.blood       opens the window
app.blood        what is in it
core.blood       what the app keeps and does
screens.blood    how it is drawn
panels.blood     its sidebar and menus
```

What it decides is apart from how it looks, so most of its tests need no window.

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

A screen takes what to show and calls the components. A control's message is an option: `.Some(message)` acts, `.None` is disabled.

```blood file=examples/tasks/screens.blood region=one_screen
```

## The window: where the app is, focus, toasts

```blood file=examples/tasks/app.blood region=App
```

The sidebar, the command menu and a task's own menu are in `panels.blood`. An app that wants none leaves it out.

## A test, with no window

```blood file=examples/tasks/core_tests.blood region="what is typed is added as a task, kept and said"
```

[Test it](/start/tests) presses and types in the window too.
