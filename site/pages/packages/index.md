---
title: What packages are
line: A package is ready-made code your app calls. Blood fetches it for you, and you never edit it.
section: About packages
order: 39
---

You may need none of this page: an app made as [Install](/install) says has every package already, and most apps never call more than a few.
Read on when you add one to another app, or want to know what each is for.

## Which one to take

| Your app needs | Package | Page |
|---|---|---|
| controls you draw yourself to take the keyboard, open menus, be dragged | `prim` | [Focus, keys and menus](/packages/prim) |
| to keep and change a text by itself | `edit` | [Text editing](/packages/edit) |
| to wait for something: a file, a program, a server | `flow` | [Loading and background jobs](/packages/flow) |
| more than one screen, with a way back | `route` | [Screens and history](/packages/route) |
| values worked out from others, only when those change | `rx` | [Reactive state](/packages/rx) |
| tests that press and type | `probe` | [Testing an app](/packages/probe) |
| a picture of a window in a file | `snap` | [Pictures of a screen](/packages/snap) |
| to find its own fonts and pictures once it is built | `native` | [The app's own files](/packages/native) |
| to update itself | `update` | [Updates](/packages/update) |

The buttons, menus and tables are not packages. They are files copied into your app, so that you can change them: [Components](/components).

## How to add one

In your app's folder. This adds `rx`; every package's page has its own command.

{{adding rx}}

- `--path` is the package.
- `--branch=main` takes the newest. `package.lock` then keeps that very version until you run `blood pkg update`.
- `--caps`, where a command has it, is what the package may reach: `Fs` is files, `Process` is starting programs. Blood refuses the rest.

Your code then calls it by its name, with nothing to import: `rx.Reactor.new()`.
