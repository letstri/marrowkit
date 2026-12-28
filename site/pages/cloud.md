---
title: MarrowKit Cloud
line: Build, sign and release a Blood app from a page, on a computer or a phone.
section: Build and release
order: 90
---

It is not open to everybody: at [cloud.marrowkit.com](https://cloud.marrowkit.com) you can sign in only if an organisation there
has let your GitHub login in. The app needs a window, and none of MarrowKit's components.

## Your Mac or the cloud

| | On your Mac | MarrowKit Cloud |
|---|---|---|
| You work | in a terminal: `./marrow release` | on a page |
| Built on | your Mac | a Mac of GitHub's, in your own GitHub Actions |
| Account | none | GitHub |
| Certificate | your keychain | your repository's secrets |
| People download from | any host you choose | dl.marrowkit.com |

Both give the same files from one `ship.blood`, and neither needs the other.

## What it does

- **A build** starts with a press and shows each step, and where one failed. Its files are kept.
- **A release** goes to everybody, or first to 5, 25 or 50 in a hundred of the copies.
- **Taking one back** serves the one before again. A copy that has updated already stays as it is.

It keeps no source code. It reads two files of your repository: `package.blood` and `workspace.blood`.

## Not yet

- Signing up.
- Linux: `./marrow release` makes it, on Linux. The cloud does not yet.
- Intel Macs, Windows, and programs without a window.
- A certificate kept by the cloud.

Next: [the workflow it starts](/guides/github).
