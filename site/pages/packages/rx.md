---
title: rx
code: rx
line: Values worked out from other values, and only again when those change.
section: Every package
order: 44
---

Many apps do not need it: a plain struct that is drawn again is enough. Take it when working a value out each time costs too much. [When that is](/guides/state).

{{add rx}}

## A small example

A price that follows three values:

```blood file=rx/README.md fence="namespace demo"
```

## Main parts

| Name | What it is for |
|---|---|
| [`Signal`](/packages/rx/all#signal) | a value others follow |
| [`Memo`](/packages/rx/all#memo) | a value worked out from them |
| [`Effect`](/packages/rx/all#effect) | something done when they change |
| [`Reactor`](/packages/rx/all#reactor) | makes them and knows what changed; one a program |
| [`Stamp`](/packages/rx/all#stamp) | tells a view whether it has to be drawn again |

## Limits

- Nothing runs when you write a value. Call your function that works things out after each update.
- A memo sees a change only of a signal or another memo, not of a plain field.
- Work memos out in the order they read each other.

{{every rx}}
