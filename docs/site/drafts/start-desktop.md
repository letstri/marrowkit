---
title: Start on the desktop
line: A window on the kit in four steps, on macOS on Apple silicon.
section: Start
---

> Draft. A fence that names a file is filled by the build from that file (PLAN.md, section 7); the
> line in italics under it says what it will show. Nothing here is typed code.

# Start on the desktop

You need a Mac with Apple silicon and [Blood](https://github.com/anomalyco/blood) 0.0.24. The kit
pins that version: `blood` switches to it by itself when your manifest names it.

There are two things to get. The packages (`rx`, `route`, `flow`, `edit`, `prim`, `probe`,
`snap`) come as one dependency fetched from Git. The component kit is not a package: you copy its
folder into your app and own it, as you would a shadcn component.

## 1. A package with the dependency

Make a folder and put this in `package.blood`:

```blood file=site/samples/start-desktop/package.blood
```
*the manifest of desktop/README.md: name, entry, the pinned toolchain, three dependencies, two grants*

The two grants are Blood's rule, not the kit's: a package that reaches the file system or starts a
process through another package must be approved by the app that fetches it. `flow` keeps small
files and runs child processes; `snap` writes pages. If a grant is missing, `blood pkg lock`
prints the line to add.

## 2. Check it with no window

Before a window, run the packages alone. Put this in `main.blood`:

```blood file=desktop/examples/readme/main.blood
```
*the README's example: typed routes, a title derived from signals, data that says when it is due*

```sh file=site/samples/start-desktop.sh region=run
```
*`blood pkg lock`, then `blood run`*

`blood pkg lock` needs the network the first time: it fetches this repository and Blood's own
packages into Blood's cache. `blood run` prints nothing and exits 0. That is the whole check: the
program's last lines are its own assertions.

## 3. Copy the kit

From a clone of the repository, copy `desktop/kit` and `desktop/fonts` into your folder, and give
the kit's files your namespace so that its names are bare in your code:

```sh file=site/samples/start-desktop.sh region=kit
```
*two copies and one `sed` on the first line of each kit file*

Add one line to the manifest's dependencies, after `ui.app`:

```blood file=site/samples/start-desktop/package.blood region=motion
```
*the `motion` dependency*

## 4. A window

Replace `main.blood` with the kit's first program: a button with a tooltip, a checkbox, and a menu
that opens under a select, closes on Escape or a press outside and gives the keyboard back.

```blood file=desktop/kit/examples/window/main.blood
```
*the program of desktop/kit/README.md*

```sh file=site/samples/start-desktop.sh region=window
```
*`blood pkg lock`, `blood run`*

Run it from the app's folder, where it finds `fonts`. `blood test` runs the kit's tests too, since
they are now your files. `blood build` leaves the program in the folder under the package's name:
put it and `.blood/` in your `.gitignore`.

## What you have

A window whose focus, Escape, layers and selection behave as a web page's do, because `prim`'s
root is connected in three places of that program: a value in its state, one call in `draw`, one
call after each frame. [The HTML feel](/guides/html-feel) says what each does.

## Limits you will meet first

- **Nothing is released.** Until the first tag, the address in the manifest fetches nothing. Point
  the dependency at a clone on your disk, at one of its commits, and put `BLOOD_PKG_ALLOW_LOCAL=1`
  before each `blood` command:

  ```blood file=site/samples/start-desktop/local.blood region=marrowkit
  ```
  *the same line with a `file://` address and a `rev`*

- **macOS on Apple silicon only.** Intel Macs, Windows and Linux are not supported.
- **Blood is young and so is this.** Any 0.x release of either may break an API.
  [Known limits](/limits) has the rest.

Next: [the core](/core), or [one source, two apps](/start/both) if the same app should also be a
web page.

<!--
Notes for the implementer, not for the page.
- Tried on 2026-12-27 on this branch, against a local clone: steps 1 and 2 as written
  (`blood pkg lock` 10.5 s with a warm cache, `blood run` 3.6 s, exit 0). Steps 3 and 4 were not
  run by hand here; desktop/check.sh runs them, and the tasks example, which is a kit window, was
  built with `blood build`.
- The README's example and the kit's first program live only inside READMEs today, extracted by
  check.sh. Give each a file (desktop/examples/readme/main.blood, desktop/kit/examples/window/main.blood)
  that the README and this page both include.
- site/samples/start-desktop.sh is the script the gate's installs part runs; its regions are the
  commands shown.
- docs/ARCHITECTURE.md says desktop/install.sh copies the kit. It does not: that file is Blood's
  toolchain installer. The copy is two `cp` and a `sed`, as here.
-->
