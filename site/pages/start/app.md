---
title: Build the app
line: At the end there is a Notes.app you can put in Applications, and a disk image of it.
section: Ship
order: 10
step: yes
---

Until now the app ran from its folder. An application runs from anywhere, so it has to keep its notes in a place of their own.

## Find its files

`native`, which the app has since it [keeps its notes](/start/files), also knows where an application's files are. `main.blood` asks where the notes go:

```blood file=examples/path/8-pack/main.blood line="let kept = native.Kept"
```

`ID` is what macOS knows the app by. Use an address of yours turned around, and never change it once people have the app:

```blood file=examples/path/8-pack/main.blood line="pub const ID"
```

## Describe it

`marrow.json` is the file `marrow` reads to build the app: its name, its `id`, the same as `ID` above, and what goes inside. `marrow new` has already put one in your app's folder. Copy both files over yours:

{{files 8-pack}}

[What else it can say](/marrow#marrow-json): an icon, a category, links it opens.

## Build it

```sh typed=step
marrow build
```

```text typed=tree
dist/Notes.app                  the application
dist/Notes-0.1.0-arm64.dmg      a disk image, for people to download
dist/Notes-0.1.0-arm64.zip      the same, for updates
```

Open `dist/Notes.app`. It works on this Mac. On another one macOS stops it, because nobody has signed it: [the next step](/release) does.
