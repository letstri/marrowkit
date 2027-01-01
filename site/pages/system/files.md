---
title: Files
line: Let the person choose, drop, open and throw away files.
section: Native
order: 55
---

Each example asks `a.system`, the system in your app's state: [Native](/system#ask-from-a-button) puts it there.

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

## Show, open or throw away a file

```blood file=examples/everything/calls.blood region=with_a_file
```

The first shows it in Finder, the second opens it as a double click would. `trash` moves it to the Trash, from where it can come back:

```blood file=examples/everything/calls.blood region=throw_away
```

## Open a web address

It opens in the browser. Any other kind of address is refused:

```blood file=examples/everything/calls.blood region=read_more
```

## Copy and paste files and pictures

Blood's `ui` copies and pastes text. Files and pictures are here:

```blood file=examples/everything/calls.blood region=copy_it
```

```blood file=examples/everything/calls.blood region=paste_it
```

A picture is the bytes of a PNG file, in `system.picture`.

## On Linux

Choosing, showing, opening, the Trash and the browser work through the desktop. Dropping files and files or pictures on the clipboard do not.
