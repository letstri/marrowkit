---
title: Waiting for something
code: flow
line: For what an app waits for: a file, a program, an answer from a server.
section: For your app
order: 42
---

In code this package is `flow`. You need it when something takes a while. [Suspense](/components/suspense) draws the waiting.

{{add flow}}

## A small example

Ask for a price. While it is on its way, it is pending:

```blood file=examples/small/waits.blood region=ask
```

When it has come, give it over, and it can be shown:

```blood file=examples/small/waits.blood region=comes
```

Or say why it did not:

```blood file=examples/small/waits.blood region=fails
```

## Main parts

| Name | What it is for |
|---|---|
| [`Resource`](/packages/flow/all#resource) | a value that is coming, here or failed |
| [`Jobs`](/packages/flow/all#jobs) | other programs run while the window goes on |
| [`Kept`](/packages/flow/all#kept) | small files, written only when they change |
| [`Beats`](/packages/flow/all#beats) | a movement of a few steps |
| [`Phase`](/packages/flow/all#phase), [`suspense_phase`](/packages/flow/all#suspense-phase) | what to show while it comes |

## Limits

`flow` fetches nothing itself: your app does, and tells it what came. A `Kept` file that could not be written says nothing.

{{every flow}}
