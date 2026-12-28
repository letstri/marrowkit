---
title: What it is made of
line: MarrowKit is parts for making and releasing desktop apps in Blood. Take the layers you need.
section: Start
order: 1
---

{{layers}}

## One menu, three layers

A secondary press opens it. The call under it is from the app that [Install](/install) makes.

{{frame context-menu}}

| Layer | Its part of the menu |
|---|---|
| Behaviour | `prim.Context`: opens at the pointer, takes arrows and letters, closes on Escape, gives the keyboard back |
| Components | `context_menu`: paper, rows, motion |
| Your app | the rows, what each does, and this call |

```blood file=examples/tasks/panels.blood line="if a.panels.row.open()"
```
