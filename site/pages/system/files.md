---
title: Files
line: Let the person choose, drop, open and throw away files.
section: The system
order: 55
---

## Choose files to open

```blood file=examples/everything/calls.blood region=ask_for_notes
```

Leave `kinds` out for any file, and say `folders: true` for a folder. The paths are then in `system.files`; there are none when the person changed their mind:

```blood file=examples/everything/system.blood region=answers
```

## Choose where to save

```blood file=examples/everything/calls.blood region=ask_where
```

You get the path and write the file yourself.

## Files dropped on the window

Give the window `drops: true`. `update` then hears `Dropped` with the paths and where in the window they were let go.

## A file in other hands

```blood file=examples/everything/calls.blood region=with_a_file
```

The first shows it in Finder, the second opens it as a double click would, the third puts it in Open Recent. `trash` moves it to the Trash, from where it can come back:

```blood file=examples/everything/calls.blood region=throw_away
```

A web address opens in the browser. Any other kind of address is refused:

```blood file=examples/everything/calls.blood region=read_more
```

## The clipboard

`ui` has text. Files and pictures are here:

```blood file=examples/everything/calls.blood region=copy_it
```

```blood file=examples/everything/calls.blood region=paste_it
```

A picture is the bytes of a PNG file, in `system.picture`.

## On Linux

Choosing, showing, opening, the Trash and the browser work through the desktop. Dropping files, recent files and files or pictures on the clipboard do not.
