---
title: Sign it and give it to people
line: At the end other people can download the app and open it with no warning.
section: Release
order: 10
step: yes
---

Skip this page while the app is only for you.

macOS opens a downloaded app only if a developer known to Apple signed it and Apple has checked that very build. There are three ways to get there:

| | On your Mac | On GitHub | With MarrowKit Cloud |
|---|---|---|---|
| You need | an [Apple Developer Program](https://developer.apple.com/programs/enroll) membership | the same | the same |
| Your certificate is | in your keychain | in your repository's secrets | kept encrypted by Cloud |
| You do | one command a version | push a tag | press Release |
| The files are served from | wherever you put them | GitHub, or wherever you put them | Cloud |
| Read | on, here | [Release from GitHub](/guides/github) | [MarrowKit Cloud](/cloud) |

## 1. Get ready, once

Ask what is missing:

```sh typed=once
./marrow doctor
```

You need a certificate named Developer ID Application: in Xcode, Settings, Accounts, Manage Certificates, +. Then let Apple's checker know you. It asks for your Apple ID and an app password, and keeps them in your keychain under a name:

```sh typed=once
xcrun notarytool store-credentials notes-notary
```

## 2. Release a version

```sh typed=once
./marrow build --profile notes-notary
```

This builds the app, signs it, sends it to Apple, waits for the answer and packs it. `dist/Notes-0.1.0-arm64.dmg` now opens on any Mac with Apple silicon.

## 3. Put it where people can get it

The disk image is one file: any website will do. For a release on GitHub, in the app's repository:

```sh typed=once
gh release create v0.1.0 --draft --generate-notes dist/Notes-0.1.0-arm64.dmg
```

That is GitHub's own command line. It makes a draft: nobody sees it until you publish it on its page.

## A step at a time

`build` is these, for when you want to see each one:

```sh typed=once
./marrow build --app
./marrow sign --identity "Developer ID Application: Your Name (TEAMID)"
./marrow notarize --profile notes-notary
./marrow package --profile notes-notary
```

If you have several apps, `curl -fsSL https://marrowkit.com/install.sh | sh -s -- --path` puts a `marrow` on your PATH that uses the `./marrow` of the folder you are in.

[Who could do what to a release](/guides/signing) is worth reading once before many people have the app.
