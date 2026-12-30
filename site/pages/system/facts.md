---
title: About the system
line: Its version, language and look, and a message when one of them changes.
section: The system
order: 57
---

```blood file=examples/everything/calls.blood region=greeting
```

`system.facts` is always as it is now. When any of it changes `update` hears `Changed`, and the window is drawn again.

```blood file=native/facts.blood region=Facts
```

A program with no window reads them once: `native.open<u8>(ID).facts`.

`online` means there is a network, not that your server answers.

## On Linux

What the desktop tells is there: the look, the accent colour, motion, contrast, the battery, the network. `displays` is empty, and so are `app_name` and `app_version`.
