---
title: Make native desktop apps in Blood, and release them.
line: Ready-made controls, the packages behind them, and a command that builds and signs the app.
section: Home
order: 0
---

[Blood](https://blood-lang.org) is a programming language that compiles to native programs.

## Begin

With [Blood installed](/install):

```sh typed=once
blood new notes
cd notes
blood run
```

That prints a word. [Install](/install) goes on from there to a window.

## Where to go

{{columns}}
### Build your first app

One path, read in order, from an empty folder to an app that updates itself. [The path](/start)

### Look at the components

Buttons, menus, dialogs, tables: each drawn, with its code and its keys. [All components](/components)

### Release an app you have

On your Mac, on GitHub or with MarrowKit Cloud. [Three ways to release](/guides/release)
{{end}}

It is young: everything is 0.x and may change, only macOS on Apple silicon is tested whole, and no one has yet tried it with a screen reader. [Known limits](/packages#known-limits)
