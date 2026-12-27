---
title: Docking
line: Groups of tabs that split, move and resize: a tree of plain values.
section: Guides
order: 22
---

`prim.Tiles` is a layout as an editor has: groups of tabs in a tree of splits. It is values and
functions with no `ui` in them, so a test can drive it, and it draws nothing: you draw the boxes it
gives, with your own tabs in them.

```blood file=desktop/prim/tiles.blood region=Tiles
```

## Open, close, split

A tab is known by a key, a text of your own. Showing one that is open goes to it; else it takes the
place of the tab shown, or stands after it:

```blood file=desktop/prim/tiles_tests.blood region="show replaces the tab shown, opens a new one after it, or goes where the key is open"
```

## Drawing it

`layout` gives a box for each group and one for each gap between them, in whole points, with a least
size for a group when you give one. Your view draws a box at each and a divider in each gap:

```blood file=desktop/prim/tiles_tests.blood region="the layout is in whole points, the gaps are seams, and the last part takes what is left"
```

## Dragging

A tab dragged over a group is over a zone of it: near an edge it would split the group that way, in the
middle join it. `zone_in` says which, `zone_box` what to shade, and `drop` does it:

```blood file=desktop/prim/tiles_tests.blood region="dropping on each zone splits that way, in the middle joins, on itself as its only tab nothing"
```

A gap drags too, and where gaps meet all of them move.

## Keeping it

`text` writes a layout as a few lines and `parse_tiles` reads it back; a text that does not read gives one
empty group. `prune` drops the tabs whose thing is gone.

## Not there yet

The kit has no docking component on either platform: the model is tested, and the look is the app's. On
the web nothing carries it.
