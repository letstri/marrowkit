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

```blood file=examples/path/3-components/app.blood line='v.row("add"' until="menu_trigger_of("
```

The field keeps what is typed in it: `r.value` reads it by the field's key, and `r.set` empties it once the note is added. Every component that holds something does so, until your app gives it a `value` of its own.

A button takes a message, or `.None` when it cannot be pressed. `t` is the theme, all the colours in one value, yours to change: [Colours and sizes](/components/theme).

## Run it with the kit

The components together are the kit. `main.blood` becomes one call of its `run`, which opens the window and calls `draw` and `update` from then on:

```blood file=examples/path/3-components/main.blood line="pub fn main" to="}"
```

`draw` now gets the theme, `t`, and the components' root, `r`, which holds what the components keep and what is open over the page. `update` gets `r` too.

The components send their own messages. Give them one variant of `Msg` to travel in; you write this once:

```blood file=examples/path/3-components/app.blood line="impl prim.Rooted for Msg" to="}"
```

## A menu

A button where it stands, and the menu after the page, both by one key:

```blood file=examples/path/3-components/app.blood line="menu_trigger_of("
```

```blood file=examples/path/3-components/app.blood line="menu_content(mut v" until="confirm(mut v"
```

A component is put together from its parts, and each part holds what you draw in it. Which row is picked is kept under `"order"`:

```blood file=examples/path/3-components/app.blood line="let order ="
```

## A dialog

`confirm` is a dialog with two buttons. It is declared after the page, opened by its key, and answers 1 for yes:

```blood file=examples/path/3-components/app.blood line="confirm(mut v"
```

```blood file=examples/path/3-components/app.blood line="Msg.Ask { id } =>" until="Msg.Kit { .. }"
```

```blood file=examples/path/3-components/app.blood line="if r.answer(" to="}"
```

Escape and a press outside close whichever is open: you write nothing for that.

## Run it

What the window shows moves to a file of its own, `app.blood`. Put both in the app's folder, `main.blood` in place of the old one:

{{files 3-components}}

```sh typed=step
blood run
```

Type a name, press Enter, delete it again. Every other component has a page in [Components](/components), with the command that brings it and its call.
