---
title: Sign it and give it to people
line: At the end other people can download the app and open it with no warning.
section: Ship
order: 11
step: yes
---

Skip this page while the app is only for you.

macOS opens a downloaded app only if a developer known to Apple signed it and Apple has checked that very build. There are three ways to get there:

| | On your Mac | On GitHub | With MarrowKit Release |
|---|---|---|---|
| You need | an [Apple Developer Program](https://developer.apple.com/programs/enroll) membership | the same | the same |
| Your certificate is | in your keychain | in your repository's secrets | kept encrypted by MarrowKit Release |
| You do | one command a version | push a tag | one command a version, or press Release |
| The files are served from | wherever you put them | GitHub, or wherever you put them | MarrowKit Release |
| Read | on, here | [Release from GitHub](/guides/github) | [MarrowKit Release](/release) |

## 1. Get ready, once

Ask what is missing, and how a build would be signed now:

```sh typed=once
marrow doctor
```

You need a certificate named Developer ID Application: in Xcode, Settings, Accounts, Manage Certificates, +. Then let Apple's checker know you. This asks for your Apple ID and an app password, and keeps them in your keychain under a name:

```sh typed=once
xcrun notarytool store-credentials notes-notary
```

## 2. Release a version

```sh typed=once
marrow release --draft --profile notes-notary
```

This builds the app, signs it with that certificate, sends it to Apple, waits for the answer and packs it. `dist/Notes-0.1.0-arm64.dmg` now opens on any Mac with Apple silicon and macOS {{figure macos}} or newer.

## 3. Put it where people can get it

The disk image is one file: any website will do. Or say once, in [`marrow.json`](/marrow#marrow-json), where versions go and where installed copies look for them:

| Line in `marrow.json` | What `marrow release` does |
|---|---|
| `"updates": { "marrowkit": "…" }` | has [MarrowKit Release](/release) sign it and give it to people. It writes this line for you |
| `"updates": { "github": "owner/repository" }` | signs it here and makes a draft release on GitHub: nobody sees it until you publish it there |
| `"updates": { "url": "https://example.com/notes/" }` | signs it here and names the files to put on your server |

Then a version is one command, with no `--draft`:

```sh typed=once
marrow release --profile notes-notary
```

For GitHub it needs [GitHub's own command](https://cli.github.com), signed in once with `gh auth login`.

Something wrong with a version people have? `marrow rollback` gives them the one before, and `marrow status` says what they get now.

## Where a signature comes from

`marrow build` takes the first of these that is there, and says at the end which it was:

1. a certificate in variables, as on a build machine: it goes into a keychain made for this run, which is deleted however the run ends;
2. the Developer ID in your keychain. With several, name one: `--identity`;
3. none: the app opens on this Mac only. `--ad-hoc` asks for that.

| Variable | What it is |
|---|---|
| `APPLE_CERTIFICATE` | the certificate with its key, exported as a `.p12`: the file's path, or the file as base64 |
| `APPLE_CERTIFICATE_PASSWORD` | the password it was exported with |
| `APPLE_SIGNING_IDENTITY` | who signs, when there are several |

A signed app is sent to Apple when there is something to ask with, one of:

| Variables | What they are |
|---|---|
| `APPLE_API_KEY`, `APPLE_API_KEY_ID`, `APPLE_API_ISSUER` | an App Store Connect key: the `.p8` file's path, or the file as text or base64; its id; the issuer's id |
| `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | your Apple ID, a password made for this at account.apple.com, your team's id |
| `APPLE_KEYCHAIN_PROFILE` | the name of step 1, as `--profile` is; `APPLE_KEYCHAIN` when it is in another keychain than yours |

With half of a set nothing is built, and the message names what is missing. marrow prints no secret and puts none in a command's words, where other accounts of the machine could read it. A certificate or a key inside a git repository that does not ignore it is refused.

## Signed or not

{{include docs/SHIPPING.md#Signed or not}}

[How an update reaches people, and what somebody could do to one](https://github.com/wannabespace/marrowkit/blob/main/docs/SHIPPING.md) is worth reading once before many people have the app.
