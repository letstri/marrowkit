---
title: Build in the cloud
line: MarrowKit Cloud builds, signs and releases your app from a page, on a computer or a phone.
section: Cloud
order: 90
---

{{build}}

[Open MarrowKit Cloud](https://cloud.marrowkit.com)

## What it does for you

- **Builds** with one press. You watch each step, and see where one failed.
- **Keeps the files** and gives people an address to download from.
- **Releases** to everybody, or first to 5, 25 or 50 in a hundred of the installed copies.
- **Takes a release back** by serving the one before. A copy that has updated already stays as it is.

## How to begin

1. Sign in with GitHub. For now an organisation there has to let your login in.
2. Add an app: choose its repository and give its name and its identifier.
3. Install MarrowKit on that repository, as the page asks, and put the build workflow in it. An app from [Install](/install) has it; another gets it by `marrow ci`.
4. Press Build.

## What it needs

A Blood app with a window, for macOS on Apple silicon, in a repository on GitHub. It may be made without MarrowKit's components.
To sign, it needs [your certificate among the repository's secrets](/guides/github#the-secrets).

{{figure where}} MarrowKit Cloud keeps no source code: it reads `package.blood` and `workspace.blood`, and no other file.

## Not yet

- Signing up by yourself.
- Linux: `./marrow release` makes it, on Linux. The cloud does not yet.
- Intel Macs and Windows.
- Programs without a window.
- A certificate kept by the cloud.
