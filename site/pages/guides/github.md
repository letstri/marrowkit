---
title: Give it out with GitHub
line: Your own certificate in your repository. Push a tag, and GitHub builds the app, signs it and makes a draft release.
section: Without our service
order: 11
---

{{release}}

## The command

Say in `marrow.json` that versions are given out at GitHub. The repository has to be public: installed copies read their updates from it.

```json typed=once
"updates": { "github": "OWNER/REPOSITORY" }
```

Then, in your app's folder:

```sh typed=once
marrow ci
```

It writes `.github/workflows/marrowkit.yml` and the script it needs. Commit and push them.

## The first build

{{include docs/GITHUB.md#The first build}}

## The secrets

{{include docs/GITHUB.md#The secrets}}

## Updates

Installed copies read the newest release that is published. A draft reaches nobody until you publish it, and a pre-release never does. Leave every file of a release where it is: the small `.json` and `.sig` say that there is a version, and prove it is yours. [What the app itself needs](/start/updates) is two lines.

## With no CI

`marrow release` does the same from your own Mac: it signs the app and makes the draft. `marrow rollback` takes a release back.

## More

[The whole document on GitHub](https://github.com/wannabespace/marrowkit/blob/main/docs/GITHUB.md) says the rest: apps for Linux, private repositories, releases with no certificate, and how to change the workflow.
