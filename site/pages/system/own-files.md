---
title: The app's own files
code: native
line: What an app keeps between two runs, and where it finds its pictures, sounds and fonts.
section: Native
order: 58
---

It is a part of `native`: [Native](/system) says how to add it.

## Keep something

`Kept` is a folder of small files. Read one as the app starts:

```blood file=examples/path/5-files/main.blood line="let kept" to="let found"
```

Then save at every turn of the loop. Nothing is written while the text is the same:

```blood file=examples/path/5-files/main.blood line="if mine"
```

A built app keeps them in the folder the system has for it, which `support` names:

```blood file=examples/path/8-pack/main.blood line="let kept = native.Kept"
```

## Find a file you packed

Where a sound of yours is, both when you run the app from its source and when it is built:

```blood file=examples/small/files.blood region=file
```

## Main parts

| Name | What it is for |
|---|---|
| [`resources`](/packages/native/all#resources) | the folder of the files you packed; empty when the app runs from its source |
| [`Kept`](/packages/native/all#kept) | a folder of small files, each written only when it changed |
| [`support`](/packages/native/all#support) | the folder for what the app keeps; it is not made for you |
| [`bundled`](/packages/native/all#bundled) | whether this is the built app |

## Limits

- `resources()` ends in `/`. An app may not write there.
- `support(id)` names the folder and does not make it: `std.sys.Fs.make_dir_all` does. On a Mac it is `Library/Application Support/<id>` in the person's home folder, on Linux `<id>` in `~/.local/share`.

