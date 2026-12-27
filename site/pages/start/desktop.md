---
title: Start on the desktop
line: A window on the kit in four steps, on macOS on Apple silicon.
section: Start
order: 1
---

You need a Mac with Apple silicon and [Blood](https://github.com/anomalyco/blood) {{figure blood}}. The kit
pins that version: `blood` switches to it by itself when your manifest names it.

There are two things to get. The packages ([rx](/packages/rx), [route](/packages/route),
[flow](/packages/flow), [edit](/packages/edit), [prim](/packages/prim), [probe](/packages/probe),
[snap](/packages/snap)) come as one dependency fetched from Git. The component kit is not a package:
you copy its folder into your app and own it, as you would a shadcn component.

> {{figure version}} is not tagged yet, so the manifest below follows the branch `main`. `blood pkg lock` writes
> the commit it found in `package.lock`, and your app stays on it until you run `blood pkg update`.

Clone the repository first, beside where your app will be: the kit is copied out of it in step 3, by the
path `../marrowkit`.

```sh file=site/samples/start-desktop.sh region=clone
```

With no Blood yet, the clone installs it, and says at its end what to add to your PATH:

```sh file=site/samples/start-desktop.sh region=blood
```

## 1. A package with the dependency

Make a folder beside the clone and put this in `package.blood`. The namespace `myapp` here is the one in
every file below; change it in all of them or in none.

```blood file=desktop/README.md fence="Package {"
```

The two grants are Blood's rule, not the kit's: a package that reaches the file system or starts a
process through another package must be approved by the app that fetches it. `flow` keeps small
files and runs child processes; `snap` writes pages. If a grant is missing, `blood pkg lock`
prints the line to add.

## 2. Check it with no window

Before a window, run the packages alone. Put this in `main.blood`:

```blood file=desktop/README.md fence="namespace myapp"
```

```sh file=site/samples/start-desktop.sh region=run
```

`blood pkg lock` needs the network the first time: it fetches this repository and Blood's own
packages into Blood's cache. `blood run` prints nothing and exits 0. That is the whole check: the
program's last lines are its own assertions.

## 3. Copy the kit

In your app's folder, copy the kit and its fonts in, and give the kit's
files your namespace, so that its names are bare in your code:

```sh file=site/samples/start-desktop.sh region=kit
```

Then one more dependency in the manifest, after `ui.app`:

```blood file=examples/tasks/app/package.blood line='Dep { name: "motion"'
```

## 4. A window

Replace `main.blood` with the kit's first program: a button with a tooltip, a checkbox, and a menu
that opens under a select, closes on Escape or a press outside and gives the keyboard back.

```blood file=desktop/kit/README.md fence="namespace myapp"
```

Lock and run it again, from the app's folder, where it finds `fonts`. `blood test` runs the kit's
tests too, since they are now your files. `blood build` leaves the program in the folder under the
package's name: put it and `.blood/` in your `.gitignore`.

## What you have

A window whose focus, Escape, layers and selection behave as a web page's do, because `prim`'s root
is connected in three places of that program: a value in its state, one call in `draw`, one call
after each frame. [Behaving like a page](/guides/html-feel) says what each does.

Intel Macs, Windows and Linux are not supported, and any 0.x release of Blood or of the kit may
break an API. [Known limits](/limits) has the rest.
