---
title: Release from GitHub
line: Push a tag, and GitHub builds the app, signs it and makes a draft release.
section: More on releasing
order: 72
---

{{cloud}}

## The command

In your app's folder, which has `./marrow` since [Make it an application](/start/app):

```sh typed=once
./marrow ci
```

It writes `.github/workflows/build.yml` and the script it needs. Commit and push them.

## The first build

{{include docs/GITHUB.md#The first build}}

## The secrets

{{include docs/GITHUB.md#The secrets}}

## More

[The whole document on GitHub](https://github.com/wannabespace/marrowkit/blob/main/docs/GITHUB.md) says the rest: apps for Linux, private repositories, releases with no certificate, and how to change the workflow.
