---
title: About the system
line: Its version, language and look, and a message when one of them changes.
section: Native
order: 57
---

Each example asks `a.system`, the system in your app's state: [Native](/system#ask-from-a-button) puts it there.

## Read a fact

```blood file=examples/everything/calls.blood region=greeting
```

`system.facts` is always as it is now. When any of it changes `update` hears `Changed`, and the window is drawn again.

A program with no window reads them once: [the first program of Native](/system#the-first-question).

## Every fact

```blood file=native/facts.blood region=Facts
```

`online` means there is a network, not that your server answers.

## On Linux

What the desktop tells is there: the look, the accent colour, motion, contrast, the battery, the network. `displays` is empty, and so are `app_name` and `app_version`.
