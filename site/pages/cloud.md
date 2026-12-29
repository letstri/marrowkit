---
title: Build in the cloud
line: MarrowKit Cloud signs and releases your app from a page, on a computer or a phone.
section: Cloud
order: 90
---

{{build}}

[Open MarrowKit Cloud](https://cloud.marrowkit.com)

## What it does for you

- **Builds** with one press, on your own machines. You watch each step, and see where one failed.
- **Signs** what was built, has Apple notarize it, and makes the disk image and the feed.
- **Keeps the files** and gives people an address to download from.
- **Releases** to everybody, or first to 5, 25 or 50 in a hundred of the installed copies.
- **Takes a release back** by serving the one before. A copy that has updated already stays as it is.

## How to begin

1. Sign in with GitHub. For now an organisation there has to let your login in.
2. Add an app: choose its repository and give its name and its identifier.
3. Install MarrowKit on that repository, as the page asks. The app's page then adds the build workflow by a pull request; `marrow cloud ci` writes the same.
4. Press Build.

## What it needs

A Blood app with a window, for macOS on Apple silicon, in a repository on GitHub. It may be made without MarrowKit's components.
Its code is compiled in your GitHub Actions or on your Mac, by `./marrow pack`. What is sent is the unsigned build, and nothing of it runs where it is signed.

{{figure where}} MarrowKit Cloud keeps no source code: it reads `package.blood` and `workspace.blood`, and no other file.

## Not yet

- Signing up by yourself.
- Intel Macs and Windows.
- Programs without a window.
