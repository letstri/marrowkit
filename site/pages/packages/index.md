---
title: What is in MarrowKit
line: Components you copy, packages you call, and one command. You take only what you need.
section: About packages
order: 39
---

## The packages

A package is ready-made code your app calls. Blood fetches it, and you never edit it. [The path](/start) adds the ones an app needs, each with why.

| Package | What for | Do you need it |
|---|---|---|
| [`prim`](/packages/prim) | how controls act: keyboard, menus, dragging | the components bring it |
| [`edit`](/packages/edit) | a text with a caret and undo | only to change a text outside a field |
| [`flow`](/packages/flow) | waiting for a file, a program, a server | the components bring it |
| [`route`](/packages/route) | screens, and the way back | from the second screen on |
| [`rx`](/packages/rx) | values worked out from others | only when working them out each time is slow |
| [`probe`](/packages/probe) | tests that press and type | to test your windows |
| [`snap`](/packages/snap) | a picture of a screen in a file | for documents and tests |
| [`native`](/packages/native) | finds the app's own fonts and pictures | once you build the app |
| [`update`](/packages/update) | the app updates itself | once other people have it |

The buttons, menus and tables are not packages. They are files copied into your app, so that you can change them: [Components](/components). The command that builds, signs and packs is [marrow](/marrow).

## How to add one

In your app's folder. This adds `rx`; every package's page has its own command.

{{adding rx}}

- `--path` is the package.
- `--branch=main` takes the newest. `package.lock` then keeps that very version until you run `blood pkg update`.
- `--caps`, where a command has it, is what the package may reach: `Fs` is files, `Process` is starting programs. Blood refuses the rest.

Your code then calls it by its name, with nothing to import: `rx.Reactor.new()`.

## How it fits together

You can use all of it without knowing this. Each part needs only what is below it.

{{layers}}

A menu, for example, is made of three of them. A right click opens this one:

{{frame context-menu}}

| Part | What it does for the menu |
|---|---|
| Behaviour | `prim.Context`: opens at the pointer, takes arrows and letters, closes on Escape, gives the keyboard back |
| Components | `context_menu`: how it looks and moves |
| Your app | the rows, and what each does |

## Known limits

{{include README.md#Known limits}}
