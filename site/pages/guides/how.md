---
title: How it fits together
line: What each part does and which others it needs. You can use all of it without knowing this.
section: Advanced
order: 25
---

{{layers}}

## One menu, three layers

A right click opens it. The call under it is from [the bigger app](/guides/app).

{{frame context-menu}}

| Layer | Its part of the menu |
|---|---|
| Behaviour | `prim.Context`: opens at the pointer, takes arrows and letters, closes on Escape, gives the keyboard back |
| Components | `context_menu`: how it looks and moves |
| Your app | the rows, what each does, and this call |

```blood file=examples/tasks/panels.blood line="if a.panels.row.open()"
```
