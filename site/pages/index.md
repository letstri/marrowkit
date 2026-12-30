---
title: Make native desktop apps in Blood, and release them.
line: Ready-made controls, the packages behind them, and a command that builds and signs the app.
section: Home
order: 0
---

[Blood](https://blood-lang.org) is a programming language that compiles to native programs.

## Begin

With [Blood and marrow installed](/install):

```sh typed=once
marrow new notes
cd notes
blood run
```

A window opens with a small app in it, made of the components, for you to change. [Install](/install) starts from less, and explains each step.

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
