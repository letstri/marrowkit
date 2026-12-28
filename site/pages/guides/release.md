---
title: Build and release, step by step
line: From an app that runs on your Mac to one that people download and that updates itself.
section: Build and release
order: 69
---

## 1. Get marrow

```sh typed=once
curl -fsSL https://marrowkit.com/install.sh | sh -s -- --path
```

It finds the app whose folder you are in and does what that app's own `./marrow` does. An app from [Install](/install) has `./marrow`, and it works without this step.

## 2. Run the app

```sh typed=once
marrow dev
```

The window opens from the source. Nothing is written.

## 3. Build it

```sh typed=once
marrow build
```

This makes `dist/Notes.app`, which opens on this Mac. The name, the icon and the identifier are from `ship.blood`.

{{cloud}}

## 4. Sign it

For other people's Macs it needs a Developer ID certificate, which takes an [Apple Developer Program](https://developer.apple.com/programs/enroll) membership. `marrow doctor` says what is missing.

```sh typed=once
marrow sign --identity "Developer ID Application: Your Name (TEAMID)"
```

The app in `dist` is signed again, now by you.

## 5. Have Apple check it

Once, give your keychain the notary's password under a name:

```sh typed=once
xcrun notarytool store-credentials notes-notary
```

Then, for each version:

```sh typed=once
marrow notarize --profile notes-notary
```

Apple's answer is put into the app, so it opens on any Mac with Apple silicon.

## 6. Pack it

```sh typed=once
marrow package --profile notes-notary
```

```text typed=tree
dist/Notes-0.1.0-arm64.dmg         people download this
dist/Notes-0.1.0-arm64.zip         installed copies fetch this
dist/latest-mac-arm64.json         tells them there is a new version
dist/latest-mac-arm64.json.sig     proves that you said so
dist/SHA256SUMS.txt                checksums
```

Steps 3 to 6 in one command:

```sh typed=once
marrow release --profile notes-notary
```

## 7. Publish it

```sh typed=once
marrow publish
```

This makes a draft release on GitHub with those files. Nobody sees it until you publish it there. Any other server will do too: copy the files to it.

## 8. Send an update

`base_url` in `ship.blood` is the folder on your server that holds the files. Installed copies look there every six hours.

Raise `version` in `package.blood`, then release again and put the new files there. [What your server has to do](/guides/signing)

## On GitHub's Macs

```sh typed=once
marrow ci
```

This writes a workflow into your repository that runs `marrow release` there. [Release from GitHub](/guides/github)
