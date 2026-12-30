---
title: Everything around your Blood app, from the first line to the first release.
line: Take one library, or take them all.
section: Home
order: 0
---

Buttons, menus, dialogs and tables that already know the keyboard, focus and screen readers, for [Blood](https://blood-lang.org), a language that compiles to native programs. And a command that builds and signs the app.

## Begin

With [Blood and marrow installed](/install):

```sh typed=once
marrow new notes
cd notes
blood run
```

It asks [what to start from](/templates): a chat, a dashboard, settings. A window opens, and all that is in it is one short file. [Install](/install) starts from less, and explains each step.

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
