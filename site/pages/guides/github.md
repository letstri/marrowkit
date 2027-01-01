---
title: Release from GitHub
line: Push a tag, and GitHub builds the app, signs it and makes a draft release.
section: Ship
order: 12
---

{{release}}

## The command

In your app's folder, which has `./marrow` from `marrow new` or `marrow init`:

```sh typed=once
marrow workflow
```

It writes `.github/workflows/build.yml` and the script it needs. Commit and push them.

## The first build

{{include docs/GITHUB.md#The first build}}

## The secrets

{{include docs/GITHUB.md#The secrets}}

## Updates from GitHub too

Installed copies can read their updates from the releases of a public repository, with no server of yours. In `marrow.json`, before the first version you give out:

```json typed=step
"updates": "https://github.com/OWNER/REPOSITORY/releases/latest/download/"
```

That address always leads to the newest release that is published, so a draft reaches nobody until you publish it, and a pre-release never does. A release has to keep all the files the workflow puts there: the small `.json` and `.sig` say that there is a version, and prove it is yours. [What the app itself needs](/start/updates) is two lines. GitHub puts a dot for a space in the name of a file, and then a copy does not find it: an app whose name has a space sets `artifact` in `marrow.json` to a name without one. A private repository does not work: a copy would need a password to read it.

## More

[The whole document on GitHub](https://github.com/wannabespace/marrowkit/blob/main/docs/GITHUB.md) says the rest: apps for Linux, private repositories, releases with no certificate, and how to change the workflow.
