---
title: A second screen
line: At the end each note opens on a screen of its own, and Cmd+[ goes back.
section: Build
order: 7
step: yes
---

Skip this page if your app has one screen.

{{frame notes-one}}

## Add the package

`route` gives each screen an address, as a website has, and remembers the way back.

```sh typed=step
blood pkg add https://github.com/wannabespace/marrowkit.git --path=route --branch=main
```

## Name the screens

```blood file=examples/path/6-screens/note.blood region=Screen
```

`path` writes a screen's address and `parse` reads one:

```blood file=examples/path/6-screens/note.blood line="impl route.Route" until="pub fn App.note"
```

## Go there and back

The app keeps where it is:

```blood file=examples/path/6-screens/app.blood line="nav: route"
```

```blood file=examples/path/6-screens/app.blood line="Msg.Go { to } =>" until="Msg.Text { m }"
```

## Draw the one it is on

```blood file=examples/path/6-screens/app.blood line="page(mut v" until="// What opens over"
```

## Copy and paste

The note's text is a [`textarea`](/components/textarea). Copy and paste need the window, so `update` only asks, and the loop does it:

```blood file=examples/path/6-screens/main.blood line="if a.copied is" to="if a.paste"
```

## Run it

{{files 6-screens}}

```sh typed=step
blood run
```

Open a note, write, press Cmd+[.
