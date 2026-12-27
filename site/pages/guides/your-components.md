---
title: Components of your own
line: A component on either platform, and the line that lets a shared screen use it.
section: Guides
order: 25
---

The kit is files you own on both sides. A component of yours is one more file, written as the kit's are.

## On the desktop

A plain function, generic over the message type, taking the theme last. It writes every state it has
itself, so a view that uses it writes no style. The tasks example has one the kit lacks:

```blood file=examples/tasks/app/parts.blood region=title
```

One that takes a body is `@inline`, and a new one must be too.

## On the web

{{include docs/WEB.md#A component: structure, and its look in one object}}

## In a shared screen

A line in the app's own routes file says which component your function is, and what each parameter becomes.
Yours counts before the kit's:

```text file=examples/tasks/web/routes.marrow line="Title  @" to="title("
```

[The contract](/compiler/contract) has every kind a parameter can be. When `marrow` meets a function that is
in neither file, it says so and stops.

## Changing one of the kit's

Edit the file: it is yours. On the web only the object `look` need change. When a parameter of a function the
contract names changes, its line changes with it, and `marrow check-contract` says which line is behind.
