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
curl -fsSL https://codeload.github.com/wannabespace/marrowkit/tar.gz/main | tar xz --strip-components=1 --exclude='*_tests.blood' marrowkit-main/kit marrowkit-main/fonts
sed -i '' '1s/^namespace .*/namespace notes/' kit/*.blood
```

The first line brings two folders, `kit/` and `fonts/`. The second makes the files part of your app, by its name.

They need four packages:

```sh typed=step
blood pkg add https://github.com/wannabespace/marrowkit.git --path=prim --branch=main
blood pkg add https://github.com/wannabespace/marrowkit.git --path=flow --branch=main --caps=Fs,Process
blood pkg add motion
blood pkg add md
```

`prim` is how controls act: the keyboard, what Escape closes. `flow` waits for things. `motion` and `md` are Blood's, for movement and Markdown. `--caps` is what a package may reach: here files and other programs.

## A field and a button

```blood file=examples/path/3-components/app.blood line='v.row("add"' until="menu_button("
```

A button takes a message, or `.None` when it cannot be pressed. `t` is the theme, `Theme.dark()` or `Theme.light()`.

## Run it with the kit

`main.blood` becomes one call. `run` opens the window, loads the kit's fonts and runs the loop:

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

Type a name, press Enter, delete it again. To add another component, open its page in [Components](/components) and copy the call.
