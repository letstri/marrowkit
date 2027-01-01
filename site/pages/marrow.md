---
title: Marrow
code: marrow
line: It builds your app, signs it and packs it for download. Every command, and what you may write in marrow.json.
section: Libraries
order: 28
---

`marrow` is [installed once](/install#1-install), for all your apps. In an app's folder it runs that app's own `./marrow`, at the version the app keeps. The installed one [counts which commands are used](/statistics).

## Commands

{{include docs/MARROW.md#The command}}

## marrow.json

`marrow.json` is a small file in your app's folder, beside `main.blood`. It says what your app is once people install it: its name, its icon, the systems it is for, and where it looks for updates. `marrow` reads it each time it builds. Your app itself never does.

You do not write it from nothing: `marrow new` puts it in a new app, and `marrow new .` in one you have. To change something, add or change a line. Then `marrow doctor` says whether it is right, and names the line that is not.

`name` and `id` are needed; the rest may be left out:

{{include docs/MARROW.md#An example}}

### Where updates come from

{{include docs/MARROW.md#Where updates come from}}

### Patterns, hooks and entitlements

{{include docs/MARROW.md#Patterns, hooks and entitlements}}

## Every field

{{every field}}

## Exit codes

For a script that calls `marrow`:

{{include docs/MARROW.md#Exit codes}}

## Limits

{{include docs/MARROW.md#Limits}}
