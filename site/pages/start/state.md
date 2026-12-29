---
title: Text, a button and state
line: At the end a button adds notes to a list, and you know how every screen here is made.
section: Begin
order: 3
step: yes
---

An app is three things: what it holds, how that looks, and what changes it.

## What it holds

```blood file=examples/path/2-state/main.blood region=App
```

## What can happen

```blood file=examples/path/2-state/main.blood region=Msg
```

## How it looks

`draw` is called again after each change. It never changes anything itself.

```blood file=examples/path/2-state/main.blood line="fn draw" until="/// What each message"
```

- `col` puts things under each other. `ui.Box` is its size, the gaps and the space around.
- `"new"` is the button's key: its name among what stands beside it, so it is the same button in the next drawing.
- `Msg.New` is what a press sends.

## What changes it

```blood file=examples/path/2-state/main.blood line="fn update" until="pub fn main"
```

## Run it

{{files 2-state}}

```sh typed=step
blood run
```

Press New note. A press sends `Msg.New`, `update` adds a note, and `draw` shows it. Every page after this adds to these three.
