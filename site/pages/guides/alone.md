---
title: Use a part of it
line: In an app you have, or without the components.
section: Advanced
order: 23
---

## You want the components

It can be any Blood app with a window. With [`marrow` installed](/install), in the app's folder:

```sh typed=once
marrow add button dialog
```

There is nothing to set up first. The files get your app's own name at their top, and the packages they need go into `package.blood`. Where your window is opened by `ui.app.Runner`, the fonts are loaded there too. [A few more lines](/start/components#the-window-s-loop) in that loop, written once, are yours to put in: `marrow add` says when they are missing.

## You want to build and release it

```sh typed=once
marrow init
```

It asks for the name and the identifier, and writes `ship.blood` and `./marrow`. From there `marrow build` [builds it](/start/app#build-it).

## You want one package

`marrow add` and its name. These need no window, so they work in any Blood program:

| Package | For |
|---|---|
| [`rx`](/packages/rx) | values that follow others |
| [`route`](/packages/route) | addresses, and the way back |
| [`flow`](/packages/flow) | small files, other programs, what has to be fetched |
| [`edit`](/packages/edit) | a text with a caret and undo |
