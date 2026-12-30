---
title: Notifications
line: Tell the person something while they are in another app.
section: The system
order: 53
---

```blood file=examples/everything/calls.blood region=lunch
```

The first one makes macOS ask the person for permission. A press on it brings your app forward and sends `press`; a button sends its own message. All but the title can be left out.

A notification with the same `id` replaces the one before. `take_back` removes it:

```blood file=examples/everything/calls.blood region=never_mind
```

If the person said no, `update` hears `NotShown` with why. Do not ask again: only they can change it, in the system's settings.

## The icon in the Dock

```blood file=examples/everything/calls.blood region=on_the_icon
```

An empty badge and `.None` for progress take them away. `attention` makes the icon jump until the person comes:

```blood file=examples/everything/calls.blood region=look_here
```

## On a Mac

Only a packaged app can show notifications. One run from its source hears `NotShown`: [make it an application](/start/app).

## On Linux

Notifications work on every usual desktop. The badge and the progress show in docks that know them, as Ubuntu's, and only a number can be a badge. No desktop says whether it showed them. There is no `attention`.
