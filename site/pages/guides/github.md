---
title: Give it out with GitHub
line: Your own certificate in your repository. Push a tag, and GitHub builds the app, signs it and makes a draft release.
section: Without our service
order: 11
---

{{release}}

## 1. Say where versions go

One line in `marrow.json`, the file in your app's folder that describes it. The repository has to be public: installed copies read their updates from it.

```json typed=once
"updates": { "github": "OWNER/REPOSITORY" }
```

## 2. Have the workflow written

In your app's folder:

```sh typed=once
marrow ci
```

It writes `.github/workflows/marrowkit.yml` and the script it needs. Commit and push them.

## 3. The first build

It needs [GitHub's own command](https://cli.github.com), `gh`, signed in once with `gh auth login`.

{{include docs/GITHUB.md#The first build}}

## 4. The secrets

With these in the repository a build is signed as yours, and opens on any Mac with no warning.

{{include docs/GITHUB.md#The secrets}}

## 5. A version

Raise `version` in `package.blood`, commit, and push a tag:

```sh typed=once
git tag v0.2.0
git push origin v0.2.0
```

GitHub builds and signs it, and makes a draft release. Publish it on its page, and people have it.

## Updates

Installed copies read the newest release that is published. A draft reaches nobody until you publish it, and a pre-release never does. Leave every file of a release where it is: the small `.json` and `.sig` say that there is a version, and prove it is yours. [What the app itself needs](/start/updates) is two lines.

## With no CI

`marrow release` does the same from your own Mac: it signs the app and makes the draft. `marrow rollback` takes a release back.

## More

[The whole document on GitHub](https://github.com/wannabespace/marrowkit/blob/main/docs/GITHUB.md) says the rest: apps for Linux, private repositories, releases with no certificate, and how to change the workflow.
