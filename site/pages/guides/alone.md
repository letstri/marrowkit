---
title: Use a part of it
line: In an app you have, or without the components.
section: Advanced
order: 23
---

Every command of [the path](/start) adds one thing to the folder you are in, so it works in an app you have already.

## You want the components, or to build and release an app you have

It can be any Blood app with a window. Its `package.blood` needs a `version`, and Blood has to be pinned: `blood toolchain use {{figure blood}}`. Then, in its folder, with [`marrow` installed](/install#3-get-marrow):

```sh typed=once
marrow init
```

It asks for the name and the identifier, and writes `ship.blood` and `./marrow`. From there `marrow add` brings [components](/start/components#get-them) and `marrow build` [builds it](/start/app#build-it). With components, the window's loop needs [a few lines](/start/components#the-window-s-loop) after each drawing.

## You want one package

Its page has the command. These need no window, so they work in any Blood program:

| Package | For |
|---|---|
| [`rx`](/packages/rx) | values that follow others |
| [`route`](/packages/route) | addresses, and the way back |
| [`flow`](/packages/flow) | small files, other programs, what has to be fetched |
| [`edit`](/packages/edit) | a text with a caret and undo |
