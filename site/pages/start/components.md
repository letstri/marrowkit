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

In the app's folder, or in any folder inside it:

```sh typed=step
marrow add button text-field menu dialog list scroll-area toaster focus-ring
```

Their files are in `kit/` now, and what they need came along. `marrow add` alone lists all there are.

Run it again whenever you want one more. A file you have changed is never written over without asking.

## A field and a button

```blood file=examples/path/3-components/app.blood line='v.row("add"' until="menu_button("
```

A button takes a message, or `.None` when it cannot be pressed. `t` is the theme, all the colours in one value, yours to change: [Colours and themes](/components/theme).

## Run it with the kit

`main.blood` becomes one call. `run` opens the window and runs the loop:

```blood file=examples/path/3-components/main.blood line="pub fn main" to="}"
```

`draw` now gets the theme, `t`, and the kit's root, `r`, which holds what is open over the page. `update` gets `r` too.

The components send their own messages. Give them one variant of `Msg` to travel in; you write this once:

```blood file=examples/path/3-components/app.blood line="impl prim.Rooted for Msg" to="}"
```

## A menu

A button where it stands, and the menu after the page, both by one name:

```blood file=examples/path/3-components/app.blood line="menu_button("
```

```blood file=examples/path/3-components/app.blood line="menu(mut v"
```

`update` asks whether a row was picked:

```blood file=examples/path/3-components/app.blood line="if r.took("
```

## A dialog

`confirm` is a dialog with two buttons. It is declared after the page, opened by its name, and answers 1 for yes:

```blood file=examples/path/3-components/app.blood line="confirm(mut v"
```

```blood file=examples/path/3-components/app.blood line="Msg.Ask { id } =>" until="Msg.Kit { e }"
```

```blood file=examples/path/3-components/app.blood line="if r.answer(" to="}"
```

Escape and a press outside close whichever is open; nothing lists them.

{{files 3-components}}

## Run it

```sh typed=step
blood run
```

Type a name, press Enter, delete it again. Every other component has a page in [Components](/components), with the command that brings it and its call.
