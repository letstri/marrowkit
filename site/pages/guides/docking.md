---
title: Tabs and panes people drag
line: Tabs and splits that are dragged about a window, and the layout behind them as plain values.
section: Behaviour
order: 41
---

Groups of tabs in a tree of splits, as an editor has. The kit draws them and moves them; your app keeps
one value, the layout, and says what a tab shows.

{{frame dock}}

[The kit's part](/components/dock) is `dock`, for the groups with their tabs, cards and dividers, and
`dock_over`, called last in the window, for what shows while something is dragged. The panes example is a
whole app on them: a list of notes at the side, and panes any of them is dragged to.

```blood file=examples/panes/app.blood region=draw
```

`prim.drags` after a row of the list is what makes the row draggable. The rest arrives as one message, and
`Dock.on` answers with the layout to keep:

```blood file=examples/panes/app.blood region=update
```

A tab dragged over the middle of a group, the half of it both ways, joins it; round that the nearest edge
splits it, the corners parted by the lines from the group's to the middle's. Among its tabs it goes in at the
bar. `Dock.rim` is how far in the edges reach, a quarter, and `Dock.cling` how many points past a line the
pointer goes before the shade follows, so it does not flicker on one. Escape puts it back. A line between groups drags, takes the arrow keys and evens out on a
double click. What the pointer changed moves to its place; what a key changed is there at once, and so is
everything under Reduce Motion.

## The layout

`prim.Tiles` is the value: no `ui` in it, so a test can drive it.

```blood file=prim/tiles.blood region=Tiles
```

A tab is known by a key, a text of your own. Showing one that is open goes to it; else it takes the
place of the tab shown, or stands after it:

```blood file=prim/tiles_tests.blood region="show replaces the tab shown, opens a new one after it, or goes where the key is open"
```

`split`, `drop` and `size` change it from a command or a key, by the same rules a drag has:

```blood file=prim/tiles_tests.blood region="dropping on each zone splits that way, in the middle joins, on itself as its only tab nothing"
```

## Keeping it

`text` writes a layout as a few lines and `parse_tiles` reads it back; a text that does not read gives one
empty group. `prune` drops the tabs whose thing is gone.

## With a look of your own

[prim](/packages/prim) has the whole of it with no look: which tabs and groups are where in this frame, where
what is dragged would land, and the hit boxes of the dividers. Its page has a program that draws them itself.
A drop on another window of the app is not known to it.