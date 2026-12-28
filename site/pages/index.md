---
title: Make native desktop apps in Blood, and release them.
line: A kit of components, from a button to a table and a command menu, with the behaviour under them that is easy to leave out; and two ways to build, sign and release the app, on your own Mac or with MarrowKit Cloud. For macOS on Apple silicon today.
section: Home
order: 0
---

[Blood](https://github.com/anomalyco/blood) is a programming language that compiles to native programs. The kit
stands on its `ui` package. MarrowKit is not open to everybody yet: [where it stands](/start).

Take the half you want: an app made without the kit is built and released the same way.

## What is in the kit

Each picture is a frame the kit drew, in both themes. Nothing was redrawn for this page.

{{columns}}
### Components

{{figure components}} of them have a page each, with a picture, the code that draws it, its keys and what a screen
reader is given.

{{frame button}}

[All components](/components)

### Docking and splits

Tabs drag between groups, and a group splits where one is dropped. The layout is a plain value the app keeps.

{{frame dock}}

[Docking](/guides/docking)

### Focus and keys

A ring for the keyboard and none for a press. Tab reaches each control once, in order.

{{frame on-focus}}

[Behaviour](/guides/behaviour)

### Motion

A mark changes in a few whole steps, as here from left to right; a box moves on a spring that does not bounce. Reduce
Motion stops what travels.

{{frame on-motion}}

[Motion](/guides/motion)

### Selection

Text on a screen selects by letter, by word and by paragraph, and a drag past the edge scrolls.

{{frame on-selection}}

[Behaviour](/guides/behaviour)

### Layers

Escape and a press outside close the innermost menu or popover open, and the keyboard goes back to what opened it.

{{frame menu}}

[Behaviour](/guides/behaviour)
{{end}}

## The packages under it

The kit is files an app keeps a copy of. What it stands on is packages, each with its own tests, naming nothing above it.

{{packages}}

## From an app to a release

Two equal ways to build, sign and release a Blood app with a window, whether it uses the kit or not.

{{columns}}
### On your own Mac

One command makes the application, its zip, its disk image and the feed it updates from. It needs no account.

[Package marrow](/packages/marrow)

### MarrowKit Cloud

A page starts the build in your own GitHub Actions, shows how it goes, keeps its files and gives a signed one to people. Only
logins that were let in can enter today.

[What the cloud is](/cloud)
{{end}}

## What is there, and what is not

{{columns}}
### Works, with tests

- The components and packages on this site, on macOS on Apple silicon.
- Dark and light, and Reduce Motion.
- The keyboard, and names and roles for a screen reader.

### Not yet

- A release. Version {{figure version}} is not out.
- Intel Macs, Windows and Linux.
- A run with a screen reader: names and roles are tested, not what one says.
{{end}}