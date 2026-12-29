---
title: Add components
line: At the end Notes has a text field, a menu that sorts and a dialog that asks before it deletes.
section: Build
order: 4
step: yes
---

Components are files you copy into your app. They are yours from then on: to change one, edit its file.

{{frame notes-list}}

## Get them

In the app's folder:

```sh typed=step
marrow add button text-field menu dialog page toaster
```

It copies their files into `kit/` and the letters they are drawn with into `fonts/`, with the other files these need, and adds the packages they stand on. `marrow add` alone lists all there are.

Run it again whenever you want one more. A file you have changed is never written over without asking.

## A field and a button

```blood file=examples/path/3-components/app.blood line='v.row("add"' until="menu_button("
```

A button takes a message, or `.None` when it cannot be pressed. `t` is the theme, `Theme.dark()` or `Theme.light()`.

## A menu

Whatever opens has three parts: a value in `App` that knows whether it is open, a button, and the menu itself.

```blood file=examples/path/3-components/app.blood line="menu_button("
```

```blood file=examples/path/3-components/app.blood line="menu(mut v"
```

`update` hands it what happened, and learns what was picked:

```blood file=examples/path/3-components/app.blood line="Msg.Sort { e } =>"
```

## A dialog

`confirm` is a dialog with two buttons. `value: 1` is a yes.

```blood file=examples/path/3-components/app.blood line="confirm(mut v"
```

```blood file=examples/path/3-components/app.blood line="Msg.Ask { id } =>" until="Msg.Root { e }"
```

What is open is told in one place, so that Escape and a press outside close the right one:

```blood file=examples/path/3-components/app.blood region=layers
```

## The window's loop

`main.blood` now runs the loop itself, because components need one thing after each drawing: `a.root.frame`, which follows the keyboard. You write this once.

{{files 3-components}}

## Run it

```sh typed=step
blood run
```

Type a name, press Enter, delete it again. Every other component has a page in [Components](/components), with the command that brings it and its call.
