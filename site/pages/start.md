---
title: Start
line: The kit is not open yet. What it runs on, and what an app on it looks like.
section: Start
order: 1
---

The kit cannot be downloaded or installed today. This site shows what it holds and how it is used. How to start with it will
be on this page once it is open.

## What it runs on

macOS on Apple silicon, with Blood {{figure blood}}. It is tested nowhere else.

## What an app on it looks like

An app keeps a copy of the kit's files and changes them as it likes; the packages under the kit are dependencies. A small app
is a few files:

```text typed=tree
core.blood      what the app holds, what can happen, what each screen shows
screens.blood   functions that draw the screens with the kit
app.blood       the window around them: where the app is, focus, toasts
main.blood      opens the window and runs its loop
kit/            the app's own copy of the kit
fonts/          the kit's typefaces
```

A screen is a function that calls the kit. This is a whole one, of the app on the [home page](/):

```blood file=examples/tasks/screens.blood region=one_screen
```

[An app's parts](/guides/app) goes through the files, and [Components](/components) shows what a screen can call.

## From an app to a release

An app is built, signed and released with a command on your own Mac or with MarrowKit Cloud:
[the two ways](/cloud#two-ways-to-build-sign-and-release).
