---
title: State and messages
line: At the end a button adds notes to a list, and you know how every screen here is made.
section: Start
order: 3
step: yes
---

An app is three things: what it holds, how that looks, and what changes it. Each is a few lines of `main.blood`.

Every page from here goes the same way: first the parts, then the whole files to copy, and one command to run.

## What it holds

A list of notes, empty at the start:

```blood file=examples/path/2-state/main.blood region=App
```

## What can happen

One thing, for now: the button is pressed. Each thing that can happen is a message.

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

`update` gets each message and changes what the app holds:

```blood file=examples/path/2-state/main.blood line="fn update" until="pub fn main"
```

## Run it

Put this in `main.blood`, in place of what is there. The marked lines are new:

{{files 2-state}}

```sh typed=step
blood run
```

Press New note. A press sends `Msg.New`, `update` adds a note, and `draw` shows it. Every page after this adds to these three.
