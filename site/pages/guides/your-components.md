---
title: Change or write a component
line: The components are files of your app. How they get there, how to change one, how to write one.
section: Components
order: 32
---

## Changing one

Edit its file in `kit/`. The tests that come with it say what no longer holds: `blood test`.

## Writing one

A plain function, generic over the message type, the theme last. It writes every state it has, so a view that uses it
writes no style. One that takes a body is `@inline`.

```blood file=kit/page.blood region=title
```

## What holds for every component

{{include kit/README.md#What holds for every component}}

## Starting an app on it

{{include kit/README.md#Starting an app on it}}
