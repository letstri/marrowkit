---
title: Everything around your Blood desktop app, from the first line to the first release.
line: Take one library, or take them all.
section: Home
order: 0
---

Components that already know the keyboard, focus and screen readers, the libraries an app needs beside them, and a command that builds and signs it. For [Blood](https://blood-lang.org), a language that compiles to native programs.

```sh typed=once
marrow new notes
cd notes
blood run
```

## Libraries

Each stands alone: one command brings it into an app you have.

{{libraries}}

## The path

From an empty folder to an app that updates itself, read in order.

{{steps}}

## Release

Sign and deliver by hand, from your CI, or let [MarrowKit Release](/release) do it: you build the app, it signs it, makes the download and brings the next version to people who have it.

## Where it stands

macOS on Apple silicon and Linux are whole. Windows is early: apps run, install and update there in our tests, and no person has used one yet. Everything is 0.x and may change; your app keeps the versions it pins until you update. [Known limits](/packages#known-limits)
