---
title: Take one library
line: Each library stands alone. One command brings it into your app, and you take only what you need.
section: Libraries
order: 20
---

| Library | In code | Take it |
|---|---|---|
| [Components](/components): buttons, menus, tables | files in `kit/` | for controls that are finished |
| [Router](/packages/route): screens and Back | `route` | from the second screen on |
| [Form](/packages/form): errors at the right time | `form` | once a form has two fields and a button |
| [Valid](/packages/valid): typed text, a file, an argument | `valid` | once a value comes from outside |
| [Hotkeys](/packages/keys): shortcuts on every layout | `keys` | the components bring it |
| [Async](/packages/async): a program, a server, a big file | `async` | the components bring it |
| [Native](/system): menus, notifications, passwords, files | `native` | when the app needs one of them |
| [Testing](/packages/probe): press, type, read | `probe` | to test your windows |
| [Devtools](/packages/devtools): what goes on in the window | `devtools` | when something looks or works wrong |
| [Updater](/packages/update): the app updates itself | `update` | once other people have it |
| [CLI](/marrow): starts, builds, signs | `marrow` | to give the app to people |
| [Storage](/packages/flow): small files the app keeps | `flow` | when it keeps something |
| [Behaviour](/packages/prim): keyboard, focus, layers | `prim` | the components bring it; alone, when you draw every control yourself |

## How to add one

In your app's folder. This adds `route`; every library's page has its own line. It is Blood's own command, and long because Blood has no package registry yet: copy it. `--rev` is the commit marrow takes the components' libraries at, so your app has one copy of each. A library a component brought is in the app already, and needs nothing.

{{adding route}}

`package.blood` then names it, with what it may reach: `Fs` is files, `Process` is starting programs. Blood refuses the rest.

Your code then calls it by its name, with nothing to import: `route.History.new(…)`.

## In an app you have

Any Blood app will do; it needs nothing of MarrowKit first.

- **A library**: Blood's own command, as above.
- **Components**: `marrow add button menu`, in an app with a window. Their files go into `kit/`, and the libraries they stand on come along. An app that opens its own window is told the few lines its loop needs: [Behaviour](/packages/prim#connecting-it).
- **Building and releasing**: `marrow init` writes `ship.blood` and `./marrow`, and asks for the app's name and identifier. Then [Make it an application](/start/app).

## Known limits

macOS on Apple silicon and Linux are whole. Windows is early: apps run, install and update there in our tests, and no person has used one yet.

{{include docs/PACKAGES.md#Known limits}}
