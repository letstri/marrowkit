---
title: flow
code: flow
line: For what an app waits for: a file, a program, an answer from a server.
section: Every package
order: 42
---

You need it when something takes a while. A component draws the waiting: [Loading placeholder](/components/suspense).

{{add flow}}

## A small example

A value asked for, and asked for again when that fails:

```blood file=flow/README.md fence="namespace demo"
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
