---
title: MarrowKit Cloud
line: A page that builds, signs and releases your Blood app, in your own GitHub Actions. What it does, what works today and what does not.
section: Cloud
order: 90
---

MarrowKit is one product in two parts. The libraries are what an app is made with, and most of this site is about them.
MarrowKit Cloud is where an app is built, signed and released when you would rather not do that on your own Mac:
[cloud.marrowkit.com](https://cloud.marrowkit.com).

The app may use MarrowKit's components or none of them. It has to be written in Blood and to have a window.

## Two ways to build, sign and release

You can do all of it with the command line on your own Mac, or with the cloud. Neither needs the other, and both give the same
files: a zip, a disk image, their checksums, and the feed from which installed copies update.

| | The command line | MarrowKit Cloud |
|---|---|---|
| You work | in a terminal, with `./marrow release` | on a page, from a computer or a phone |
| The app is built on | your Mac | a Mac of GitHub's, in your own GitHub Actions |
| Account | none | GitHub's, to sign in |
| The certificate, for a signed build | in your Mac's keychain | in the secrets of your own repository |
| People download the app from | any host you choose | MarrowKit Cloud |

Both read one description of the app, `ship.blood`. [marrow](/packages/marrow) is the command line, and
[Builds and releases on GitHub](/guides/github) is the workflow that the cloud starts.

## What the cloud does

1. **Builds.** A press starts the workflow in your repository, and the page shows each step as it goes and where one failed.
2. **Keeps the files** of the build.
3. **Releases.** A signed build is given to everybody who has the app, or first to 5, 25 or 50 in a hundred of them. The first
   download has an address that stays the same.
4. **Takes a release back.** The one before it is served again. A copy that has updated already stays as it is.

It keeps no source code. Of the files in your repository it can read two, `package.blood` and `workspace.blood`, to see whether the
app has a window.

## What is there, and what is not

{{columns}}
### Works today

- Blood apps with a window, for macOS on Apple silicon.
- Builds in your own GitHub Actions.
- Signing with a certificate that your own repository holds.
- Sign-in with GitHub, for the logins that an organisation in the cloud has let in.

### Not yet

- Signing up. A login that no organisation has let in is refused.
- Builds for Linux: the command line makes them, on Linux. Intel Macs, Windows, and programs without a window: neither does.
- Signing with a certificate that the cloud keeps for you.
- The `marrow` program, which uses the cloud from a terminal. It cannot be downloaded.
- MarrowKit for everybody. A build takes `marrow` from its private repository, so only those who can read that can set an app up:
  [where it stands](/start).
{{end}}