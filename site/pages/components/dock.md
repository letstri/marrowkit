---
title: Tabs and panes
line: Tabs that are dragged about a window, and panes that split it.
section: Components
order: 0
---

{{the dock}}

## A whole app on it

The panes example has a list of notes at the side, and panes that any of them is dragged to. Your app keeps one value, the layout, and says what a tab shows:

```blood file=examples/panes/app.blood region=draw
```

`prim.drags` after a row of the list is what lets the row be dragged. The rest comes as one message, and `Dock.on` answers with the layout to keep:

```blood file=examples/panes/app.blood region=update
```

- Let go over the middle of a pane, a tab joins it. Near an edge, it splits the pane there. Among tabs, it goes in at the bar.
- Escape puts it back.
- The line between panes drags, takes the arrow keys, and evens the panes out on a double click.
- `Dock.rim` is how far in the edges reach, a quarter of the pane.

## The layout

`prim.Tiles` is a plain value, so a test can use it without a window.

```blood file=prim/tiles.blood region=Tiles
```

A tab is known by a text of your own. `show` goes to it if it is open, else opens it:

```blood file=prim/tiles_tests.blood region="show replaces the tab shown, opens a new one after it, or goes where the key is open"
```

`split`, `drop` and `size` change the layout from a command or a key:

```blood file=prim/tiles_tests.blood region="dropping on each zone splits that way, in the middle joins, on itself as its only tab nothing"
```

`text` writes a layout as a few lines and `prim.parse_tiles` reads it back. `prune` drops the tabs whose thing is gone.

To draw the tabs yourself, use [`prim`](/packages/prim) alone: [its document](https://github.com/wannabespace/marrowkit/blob/main/docs/PRIM.md#tabs-and-splits) has such a program. A tab cannot be dropped on another window of the app.
