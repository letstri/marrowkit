---
title: Small files
code: flow
line: For what an app keeps between two runs, written only when it changed.
section: For your app
order: 42.5
---

In code this package is `flow`. A program or a server you wait for is [`async`](/packages/async).

{{add flow}}

## A small example

A folder of small files. Read one as the app starts:

```blood file=examples/path/5-files/main.blood line="let kept" to="let found"
```

Then save at every turn of the loop. Nothing is written while the text is the same:

```blood file=examples/path/5-files/main.blood line="if mine"
```

## Limits

A file is read and written whole. One that could not be written says nothing.

{{every flow}}
