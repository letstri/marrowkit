---
title: What is in MarrowKit
line: Components you copy, packages you call, and one command. You take only what you need.
section: About packages
order: 39
---

## The packages

A package is ready-made code your app calls. Blood fetches it, and you never edit it. [The path](/start) adds the ones an app needs, each with why.

| What for | In code | Do you need it |
|---|---|---|
| [How controls behave](/packages/prim): keyboard, menus, dragging | `prim` | the components bring it |
| [Screens and Back](/packages/route) | `route` | from the second screen on |
| [Loading data](/packages/async): a program, a server, a big file | `async` | the components bring it |
| [Small files](/packages/flow) the app keeps | `flow` | when it keeps something |
| [Forms](/packages/form): errors at the right time | `form` | once a form has two fields and a button |
| [Checking what comes in](/packages/valid): typed text, a file, an argument | `valid` | once a value comes from outside |
| [Keyboard shortcuts](/packages/keys), on every layout | `keys` | the components bring it |
| [The app's own files](/packages/native): its pictures, sounds and fonts | `native` | once you build the app |
| [The Mac or Linux around it](/system): menus, notifications, passwords, files | `native` | when the app needs one of them |
| [Updates](/packages/update): the app updates itself | `update` | once other people have it |
| [Test a window](/packages/probe): press, type, read | `probe` | to test your windows |

The buttons, menus and tables are not packages. They are files copied into your app, so that you can change them: [Components](/components). The command that builds, signs and packs is [marrow](/marrow).

## How to add one

In your app's folder. This adds `route`; every package's page has its own command.

{{adding route}}

`package.blood` then names it, at the same version as the rest you have of MarrowKit, with what it may reach: `Fs` is files, `Process` is starting programs. Blood refuses the rest.

Your code then calls it by its name, with nothing to import: `route.History.new(…)`.

## How it fits together

You can use all of it without knowing this. Each part needs only what is below it.

{{layers}}

A menu, for example, is made of three of them. A right click opens this one:

{{frame context-menu}}

| Part | What it does for the menu |
|---|---|
| Behaviour | `prim.Context`: opens at the pointer, takes arrows and letters, closes on Escape, gives the keyboard back |
| Components | The context menu: how it looks and moves |
| Your app | the rows, and what each does |

## Known limits

{{include docs/PACKAGES.md#Known limits}}
