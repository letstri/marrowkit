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

`router` gives each screen an address, as a website has, and remembers the way back.

{{adding router}}

The second screen has a field of many lines, a component:

```sh typed=step
marrow add textarea
```

## Name the screens

```blood file=examples/path/6-screens/note.blood region=Screen
```

`path` writes a screen's address and `parse` reads one:

```blood file=examples/path/6-screens/note.blood line="impl router.Route" until="pub fn App.note"
```

## Go there and back

The app keeps where it is, and a message takes it to another screen or back:

```blood file=examples/path/6-screens/app.blood line="nav: route"
```

```blood file=examples/path/6-screens/app.blood line="Msg.Go { to } =>" until="Msg.Add"
```

## Draw the one it is on

```blood file=examples/path/6-screens/app.blood line="scroll_area(" until="// What opens over"
```

`prim.screen` tells the kit that another address is another screen: it starts at its top, and the keyboard goes to its title. The title is a text of your own, marked as a heading:

```blood file=examples/path/6-screens/app.blood region=heading
```

## What a screen keeps

A component's value lives as long as its place on screen. Another note is another place, so the note's text is your app's: give it as `value`, and take each change.

```blood file=examples/path/6-screens/note.blood line="textarea(mut v"
```

```blood file=examples/path/6-screens/app.blood line="if r.changed<str>("
```

## Run it

`note.blood` is new, and `app.blood` and `main.blood` change. Copy each into the app's folder:

{{files 6-screens}}

```sh typed=step
blood run
```

Press Open beside a note, write in it, and press Cmd+[ to go back.
