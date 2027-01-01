---
title: Your app among others
line: One copy at a time, links that open it, start at login, and shortcuts from anywhere.
section: Native
order: 56
---

Each example asks `a.system`, the system in your app's state: [Native](/system#ask-from-a-button) puts it there.

## One copy at a time

`native.first(ID)`, first in `main`, is false when the app runs already. What this copy was opened with has then been handed over, and it ends:

```blood file=examples/everything/main.blood line="if !native.first"
```

The one that runs hears `Opened`.

## Files and links that open the app

Say in `marrow.json` which the app opens. `marrow` tells the system:

```json file=examples/everything/marrow.json line='"schemes"' to='"documents"'
```

Each comes as `Opened`, with `files` and `links`, whether the app ran before or not. Anyone can write a link, so check what is in it before you do anything.

## Start at login

```blood file=examples/everything/calls.blood region=start_with_the_computer
```

`system.facts.at_login` says whether it does. Ask the person first: put a switch in your settings.

## Keep the computer awake

Ask while a long piece of work runs, and give it back when the work is done:

```blood file=examples/everything/calls.blood region=export_film
```

```blood file=examples/everything/calls.blood region=film_is_done
```

The reason is shown to a person who asks what keeps it awake. `update` hears `Slept` and `Woke` when it sleeps all the same.

## A shortcut from anywhere

Keys, and the message they send:

```blood file=examples/everything/calls.blood region=from_anywhere
```

It works while another app is in front. `update` hears `Failed` when another app has it already. The keys are in the form of [`hotkeys.text`](/packages/hotkeys), so the person can choose them.

## On a Mac

Links, files and starting at login need the packaged app: [make it an application](/start/app).

## On Linux

All of it works. Shortcuts need a desktop that has them for apps, as recent GNOME and KDE do, and there the person agrees to each one first. `cmd` is the Ctrl key.
