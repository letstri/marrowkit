---
title: Make it an application
line: At the end there is a Notes.app you can put in Applications, and a disk image of it.
section: Release
order: 9
step: yes
---

Until now the app ran from its folder. An application runs from anywhere, so it has to carry its fonts and keep its notes in a place of their own.

## Add the packages

```sh typed=step
blood pkg add https://github.com/wannabespace/marrowkit.git --path=native --branch=main --caps=Process,Env
blood pkg add https://github.com/wannabespace/marrowkit.git --path=update --branch=main --caps=Fs,Process,Env,Clock,Random,Stdio
blood pkg add https://github.com/wannabespace/marrowkit.git --path=marrow --branch=main --caps=Fs,Process,Env,Clock,Random,Stdio
```

`native` knows where an application's files are. `marrow` builds and packs it. `update` is there because `marrow` needs it; [Update it](/start/updates) uses it.

## Find its files

`main.blood` asks where the notes go, and where the fonts are:

```blood file=examples/path/8-pack/main.blood line="let kept = flow.Kept"
```

```blood file=examples/path/8-pack/main.blood line="}, RunOpts"
```

`ID` is what macOS knows the app by. Use an address of yours turned around, and never change it once people have the app:

```blood file=examples/path/8-pack/main.blood line="pub const ID"
```

## Describe it

Here is `main.blood` with those lines, and a new file. `ship.blood` is the app's name, its identifier and what goes inside.

{{files 8-pack}}

[More to say there](/marrow#ship-blood): an icon, a category, links it opens.

## Build it

The first line writes `./marrow`, the command you use from now on. The second keeps what it makes out of Git.

```sh typed=step
blood run notes.ship.main -- launcher
echo dist/ >> .gitignore
./marrow build
```

```text typed=tree
dist/Notes.app                  the application
dist/Notes-0.1.0-arm64.dmg      a disk image, for people to download
dist/Notes-0.1.0-arm64.zip      the same, for updates
```

Open `dist/Notes.app`. It works on this Mac. On another one macOS stops it, because nobody has signed it: that is the next step.
