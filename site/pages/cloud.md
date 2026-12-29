---
title: Build in the cloud
line: MarrowKit Cloud signs and releases your app from a page, on a computer or a phone.
section: Cloud
order: 90
---

{{build}}

[Open MarrowKit Cloud](https://cloud.marrowkit.com)

## What it does for you

- **Signs** what you built, in your CI or on your own machine, has Apple notarize it, and makes the disk image and the feed.
- **Keeps the files** and gives people an address to download from.
- **Releases** to everybody, or first to 5, 25 or 50 in a hundred of the installed copies.
- **Takes a release back** by serving the one before. A copy that has updated already stays as it is.

## How to begin

1. Sign in with GitHub. For now an organisation there has to let your login in.
2. Add an app: its repository, its name and its identifier.
3. Add the build workflow, which the app's page gives, to the repository; `marrow cloud ci` writes the same. The first run asks on that page to be let in. We are given no access to your code.
4. For a Mac give your Developer ID certificate, for Linux let the page make a key. Then run the workflow, or `marrow cloud build` in the app's folder.

## What it needs

A Blood app with a window, for macOS on Apple silicon or for Linux. It may be made without MarrowKit's components.
Its code is compiled in your GitHub Actions or on your Mac, by `./marrow pack`. What is sent is the unsigned build, and nothing of it runs where it is signed.

{{figure where}} MarrowKit Cloud never sees your source code.

## Not yet

- Signing up by yourself.
- Intel Macs and Windows.
- Programs without a window.
