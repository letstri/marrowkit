---
title: Your own component
line: Change one that came with MarrowKit, or write a new one that behaves as they do.
section: Advanced
order: 20
---

## Changing one

Edit its file in `kit/`. A colour or a size that all of them share is in `kit/theme.blood`: [Theme](/components/theme).

## Writing one

A plain function, generic over the message type, the theme last. It writes every state it has, so a view that uses it
writes no style. One that takes a body is `@inline`.

```blood file=kit/form.blood region=badge
```

## What holds for every component

{{include kit/README.md#What holds for every component}}
