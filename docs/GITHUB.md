# Builds and releases on GitHub

`marrow release` makes a release at GitHub from your own machine; `marrow ci` has GitHub's machines do it. The app may be made with
MarrowKit's components or on Blood's `ui` alone.

## Say that updates come from GitHub

In `marrow.json`, before the first version you give out:

```json
"updates": { "github": "owner/repository" }
```

The repository has to be public: installed copies read its releases with no password. marrow takes the name from here alone, and asks for no token.

## From your own machine

```sh
marrow release
```

It builds and signs the app and makes a draft release named by the `version` in `package.blood`, with GitHub's own command, [`gh`](https://cli.github.com), signed in by
`gh auth login`. Nobody sees a draft: publish it on its page, and installed copies find it. On a machine of another system the same command adds that system's files
to the same draft.

- `marrow release --draft` signs and stops there: the files are in `dist`, and nothing goes to GitHub.
- `marrow status` says what is released, and what installed copies get now.
- `marrow rollback` makes the release before the latest again, with a feed that has copies of the bad one go back. Not in a repository with immutable releases: there, release a newer version.

## The command

```sh
marrow ci
```

It writes these files at the top of the repository, wherever in it the app stands. Commit and push them.

| File | What it is |
|---|---|
| `.github/workflows/marrowkit.yml` | the workflow: it runs `./marrow build` on a Mac of GitHub's, and on its Linux and Windows machines when `marrow.json` says the app is for them |
| `.github/install-linux.sh` | only for an app that is for Linux: what a window is built with there. A person may run it on a machine of theirs |
| `.github/install-windows.ps1` | only for an app that is for Windows: Blood, clang and Visual Studio's C tools |
| `.github/install-blood.sh` | Blood's own installer, for the version the app pins in `workspace.blood` or `package.blood` |

With updates at a `url` the files are the same; with MarrowKit Release it is that service's own, shorter one. No Blood pinned: `blood toolchain use <version>` first.

## The first build

```sh
gh workflow run marrowkit.yml
gh run watch
gh run download
```

Or the button: the repository's Actions page, this workflow, Run workflow. This needs no certificate. The app is not signed by you, so it
opens on another Mac only after its owner allows it in System Settings, Privacy & Security.

| Start | Signed | Leaves |
|---|---|---|
| the button, or `gh workflow run marrowkit.yml` | no | the files with the run, for 30 days |
| the same with `-f sign=true` | yes, and notarized | the same |
| the same with `-f publish=true` | as `sign` says | a draft release as well |
| a tag: `git tag v1.2.0 && git push origin v1.2.0` | yes, and notarized | a draft release |
| a tag, with the variable `MARROW_UNSIGNED` set to `true` | no | a draft release |

A draft is seen by nobody else until you publish it on its page. It is named by the `version` in `package.blood`, not by the
tag, so change that first. Each run keeps its crash symbols too, as `mac-arm64-symbols` and the like, for 90 days: put those of a
release away with it.

With [MarrowKit Release](https://release.marrowkit.com) you need none of this: `marrow ci` writes a shorter file, and the one token it needs is made on the app's page there.

## Linux as well

`"systems": ["mac", "linux"]` in `marrow.json`, then `marrow ci` again. The run builds an AppImage and a .deb for x86_64 and for arm64, beside the Mac's files;
`["linux"]` alone needs no Mac. The files are `linux-x64` and `linux-arm64` of the run. To build some of them only: `-f targets=linux-x64,linux-arm64`.

Before the first signed run, on your own machine, a Mac or not:

```sh
gh secret set MARROW_LINUX_KEY --env release < ~/.config/marrow/<the app's id>.pem
```

That file is the key installed apps know you by. `marrow ci` made it, and wrote its public half in `marrow.json`: commit that. Put the file in your password manager too. If
it is lost, copies already installed can never be updated again. [How it works](SHIPPING.md#linux).

## Windows as well

Windows is early. `"windows"` among the `systems` in `marrow.json`, then `marrow ci` again: the run leaves an installer and a zip as `windows-x64`. It is signed with the same key and the same
secret as Linux, `MARROW_LINUX_KEY`. No certificate is needed, and [without one Windows warns](SHIPPING.md#windows) whoever downloads the installer.

## The secrets

Whoever has these can sign as you. **Never put one in a chat, an issue, a file of the repository or a command's own words.**
Every command here reads it from a file or asks for it without showing it, and GitHub never shows one again.

| Secret | Where | Needed |
|---|---|---|
| `KIT_TOKEN`, a token that reads one repository | the repository | only when marrow comes from a private copy of MarrowKit |
| `APPLE_CERTIFICATE` | the environment `release` | to sign |
| `APPLE_CERTIFICATE_PASSWORD` | the same | to sign |
| `APPLE_API_KEY` | the same | to sign |
| `APPLE_API_KEY_ID` | the same | to sign |
| `APPLE_API_ISSUER` | the same | to sign |
| `MARROW_LINUX_KEY` | the same | to sign for Linux and Windows: `marrow ci` makes it |

### First the environment, then what it holds

Whoever may push a branch has a copy of the workflow to change. So the environment is opened to your default branch and to tags
`v*` alone, before it holds anything. On the page: Settings, Environments, New environment, `release`; under Deployment branches and tags,
Selected branches and tags, add the branch `main` and the tag `v*`. Or:

```sh
echo '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}' | gh api -X PUT 'repos/{owner}/{repo}/environments/release' --input -
gh api 'repos/{owner}/{repo}/environments/release/deployment-branch-policies' -f name=main -f type=branch
gh api 'repos/{owner}/{repo}/environments/release/deployment-branch-policies' -f name='v*' -f type=tag
```

Then Settings, Rules: a ruleset for `main` and one for tags `v*`, so that few may push either.

### APPLE_CERTIFICATE and APPLE_CERTIFICATE_PASSWORD

A Developer ID Application certificate, which the Account Holder of an [Apple Developer
Program](https://developer.apple.com/programs/enroll) membership makes: Xcode, Settings, Accounts, Manage Certificates, +.

1. In Keychain Access, My Certificates, choose it, with the key under it, then File, Export Items, as a `.p12`. It asks for a new password: let a
   password manager make a long one.
2. Give both to GitHub. The second command asks for the password:

```sh
base64 -i ~/Desktop/certificate.p12 | gh secret set APPLE_CERTIFICATE --env release
gh secret set APPLE_CERTIFICATE_PASSWORD --env release
```

3. Delete the `.p12`, or keep it in the password manager and nowhere else.

### APPLE_API_KEY, APPLE_API_KEY_ID and APPLE_API_ISSUER

A key by which Apple's check of apps (its notary) knows you: [App Store Connect](https://appstoreconnect.apple.com/access/integrations/api), Users and
Access, Integrations, App Store Connect API, Team Keys, +, with the Developer role. The page shows the issuer's id over the list and
the key's id in its row. The key is a file that can be downloaded once.

```sh
base64 -i ~/Downloads/AuthKey_<its id>.p8 | gh secret set APPLE_API_KEY --env release
gh secret set APPLE_API_KEY_ID --env release
gh secret set APPLE_API_ISSUER --env release
```

Then delete the file. A key that may have been seen is revoked on that same page.

## A public or a private repository

| | Public | Private |
|---|---|---|
| Minutes | standard machines cost nothing | from the plan's; a Mac's cost about ten times Linux's |
| Files of a run | for anyone signed in to GitHub, the symbols too | for who can read the repository |
| The environment | on every plan | GitHub Pro, Team or Enterprise |
| A stranger's pull request | does not start this workflow, so never runs beside a secret | the same |
| Installed apps updating from its releases | they can read them | they cannot: serve the files elsewhere, and say `"updates": { "url": … }` |

In a private repository on GitHub Free there is no environment to close. The five for signing may be secrets of the repository instead (the same
commands without `--env release`), and then **everyone who may push any branch can sign as you**: only for a repository that is yours alone.

## With no Developer ID

Leave the five out. (An app for Linux alone needs none of them: its key is its own.) The button works as it is. For tags, say once that they are not to be signed, as a variable of the repository, which is no secret:

```sh
gh variable set MARROW_UNSIGNED --body true
```

A signed run that lacks a secret stops at once and names it.

## Changing the workflow

What differs from one app to another is said outside the file, so that it can be written again:

- **What has to be made before the build** is a `before-build` hook in `marrow.json`. The resources, the icon and the helpers' files are looked for after it.
- **Another machine** is the repository's variable `MARROW_RUNNER`: a runner of your own or an image of GitHub's; else `macos-26`. An older image draws
  the window with an older SDK.

A line may be changed all the same. Each of the files ends with a line that holds a sum of what `marrow ci` wrote, so when it is run again, after an update of
MarrowKit, it can tell:

| The file | `marrow ci` |
|---|---|
| is not there, or nobody changed it | writes it |
| was changed by you, and marrow's own is what it was | keeps yours |
| was changed by you, and marrow's own is new | writes none of them, shows what it would take from yours (`-`) and bring (`+`), and ends with code 2 |

After the last, commit yours and run `marrow ci --force`, which writes marrow's; or take over the lines you want by hand. `marrow ci --print` prints the file and writes none.
