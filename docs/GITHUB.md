# Builds and releases on GitHub

One command puts a Blood app's builds and releases into its own repository on GitHub. The app may be made with MarrowKit's
components or on Blood's `ui` alone.

## Who can do this now

MarrowKit cannot be downloaded or installed today. Its repository is private, and the commands on this page and the machines
of GitHub both fetch from it. So only those who were given read access to that repository can follow this page now. For
everybody else it shows how it is done.

## The command

In a clone of MarrowKit, for an app that has no `./marrow` yet:

```text
examples/tasks/marrow add ~/code/notes --id com.example.notes --kit <address>
```

`<address>` is that of MarrowKit's own repository, as its clone was given it.

In an app that has it:

```text
./marrow ci
```

Both write the same files at the top of the repository, wherever in it the app stands. Commit and push them.

| File | What it is |
|---|---|
| `.github/workflows/build.yml` | the workflow: it runs `./marrow release` on a Mac of GitHub's, and on its Linux machines when `ship.blood` says the app is for Linux |
| `.github/install-blood.sh` | Blood's own installer, for the version the app pins in `workspace.blood` or `package.blood` |
| `.github/give-files.sh` | gives the files to [MarrowKit Cloud](https://marrowkit.com/cloud) in a run that it started, and is not run in any other |
| `.github/install-linux.sh` | only for an app that is for Linux: what a window is built with there. A person may run it on a machine of theirs |

A repository that has a `build.yml` of its own keeps it: marrow's is then `marrow.yml`, and that is the name in the commands below.

No version of Blood pinned: `blood toolchain use <version>` first. `marrow ci` says so and writes nothing.

## The first build

```text
gh workflow run build.yml
gh run watch
gh run download
```

Or the button: the repository's Actions page, build, Run workflow. This needs no certificate. The app is signed ad hoc: it
opens on another Mac only after its owner allows it in System Settings, Privacy & Security. While MarrowKit is private, one
secret is needed even so, `KIT_TOKEN` (below).

| Start | Signed | Leaves |
|---|---|---|
| the button, or `gh workflow run build.yml` | no | the files with the run, for 30 days |
| the same with `-f sign=true` | yes, and notarized | the same |
| the same with `-f publish=true` | as `sign` says | a draft release as well |
| a tag: `git tag v1.2.0 && git push origin v1.2.0` | yes, and notarized | a draft release |
| a tag, with the variable `MARROW_UNSIGNED` set to `true` | no | a draft release |

A draft is seen by nobody else until you publish it on its page. It is named by the `version` in `package.blood`, not by the
tag, so change that first. Each run keeps its crash symbols too, as `mac-arm64-symbols` and the like, for 90 days: put those of a
release away with it.

## Linux as well

`systems: [.Mac, .Linux]` in `ship.blood`, then `./marrow ci` again. The run builds an AppImage and a .deb for x86_64 and for arm64, beside the Mac's files;
`[.Linux]` alone needs no Mac. The files are `linux-x64` and `linux-arm64` of the run. To build some of them only: `-f targets=linux-x64,linux-arm64`.

Before the first signed run, on your own machine, a Mac or not:

```text
./marrow key
gh secret set MARROW_LINUX_KEY --env release < ~/.config/marrow/<the app's id>.pem
```

The first makes the key that installed apps will know you by, and writes its public half in `ship.blood`: commit that. Put the file in your password manager too. If
it is lost, copies already installed can never be updated again. [Shipping](SHIPPING.md), section 17, is how it works.

## With MarrowKit Cloud

[MarrowKit Cloud](https://marrowkit.com/cloud) is the part of MarrowKit that starts this workflow from a page of its own, shows how
the run goes, keeps the files it made and releases them. When it starts a run, the run gives it those files at the end.

The workflow does not need it. A run started by the button, by `gh` or by a tag sends nothing there.

## The secrets

Whoever has these can sign as you. **Never put one in a chat, an issue, a file of the repository or a command's own words.**
Every command here reads it from a file or asks for it without showing it, and GitHub never shows one again.

| Secret | Where | Needed |
|---|---|---|
| `KIT_TOKEN` | the repository | while MarrowKit is private |
| `MACOS_CERTIFICATE_P12` | the environment `release` | to sign |
| `MACOS_CERTIFICATE_PASSWORD` | the same | to sign |
| `NOTARY_KEY_P8` | the same | to sign |
| `NOTARY_KEY_ID` | the same | to sign |
| `NOTARY_ISSUER` | the same | to sign |
| `MARROW_LINUX_KEY` | the same | to sign for Linux: `./marrow key` makes it |

### First the environment, then what it holds

Whoever may push a branch has a copy of the workflow to change. So the environment is opened to your default branch and to tags
`v*` alone, before it holds anything. On the page: Settings, Environments, New environment, `release`; under Deployment branches and tags,
Selected branches and tags, add the branch `main` and the tag `v*`. Or:

```text
echo '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}' | gh api -X PUT 'repos/{owner}/{repo}/environments/release' --input -
gh api 'repos/{owner}/{repo}/environments/release/deployment-branch-policies' -f name=main -f type=branch
gh api 'repos/{owner}/{repo}/environments/release/deployment-branch-policies' -f name='v*' -f type=tag
```

Then Settings, Rules: a ruleset for `main` and one for tags `v*`, so that few may push either.

### MACOS_CERTIFICATE_P12 and MACOS_CERTIFICATE_PASSWORD

A Developer ID Application certificate, which the Account Holder of an [Apple Developer
Program](https://developer.apple.com/programs/enroll) membership makes: Xcode, Settings, Accounts, Manage Certificates, +.

1. In Keychain Access, My Certificates, choose it, with the key under it, then File, Export Items, as a `.p12`. It asks for a new password: let a
   password manager make a long one.
2. Give both to GitHub. The second command asks for the password:

```text
base64 -i ~/Desktop/certificate.p12 | gh secret set MACOS_CERTIFICATE_P12 --env release
gh secret set MACOS_CERTIFICATE_PASSWORD --env release
```

3. Delete the `.p12`, or keep it in the password manager and nowhere else.

### NOTARY_KEY_P8, NOTARY_KEY_ID and NOTARY_ISSUER

A key by which Apple's notary knows you: [App Store Connect](https://appstoreconnect.apple.com/access/integrations/api), Users and
Access, Integrations, App Store Connect API, Team Keys, +, with the Developer role. The page shows the issuer's id over the list and
the key's id in its row. The key is a file that can be downloaded once.

```text
base64 -i ~/Downloads/AuthKey_<its id>.p8 | gh secret set NOTARY_KEY_P8 --env release
gh secret set NOTARY_KEY_ID --env release
gh secret set NOTARY_ISSUER --env release
```

Then delete the file. A key that may have been seen is revoked on that same page.

### KIT_TOKEN

A machine of GitHub's has to read MarrowKit, which is private. The token is made on GitHub: your picture, Settings, Developer settings,
Personal access tokens, Fine-grained tokens, Generate new token. The resource owner is MarrowKit's, Only select repositories, that one alone,
Repository permissions, Contents, Read-only.

```text
gh secret set KIT_TOKEN
```

It is the repository's own secret and not the environment's, since unsigned runs read it too. So whoever may push a branch
can read it: that is why it reads one repository and no more.

## A public or a private repository

| | Public | Private |
|---|---|---|
| Minutes | standard machines cost nothing | from the plan's; a Mac's cost about ten times Linux's |
| Files of a run | for anyone signed in to GitHub, the symbols too | for who can read the repository |
| The environment | on every plan | GitHub Pro, Team or Enterprise |
| A stranger's pull request | does not start this workflow, so never runs beside a secret | the same |
| Installed apps updating from its releases | they can read them | they cannot: serve the files elsewhere, at `base_url` |

In a private repository on GitHub Free there is no environment to close. The five may be secrets of the repository instead (the same
commands without `--env release`), and then **everyone who may push any branch can sign as you**: only for a repository that is yours alone.

## With no Developer ID

Leave the five out. (An app for Linux alone needs none of them: its key is its own.) The button works as it is. For tags, say once that they are not to be signed, as a variable of the repository, which is no secret:

```text
gh variable set MARROW_UNSIGNED --body true
```

A signed run that lacks a secret stops at once and names it.

## Changing the workflow

What differs from one app to another is said outside the file, so that it can be written again:

- **What has to be made before the build** is a `before-build` hook in `ship.blood`. The resources, the icon and the helpers' files are looked for after it.
- **Another machine** is the repository's variable `MARROW_RUNNER`, a runner of your own or an image of GitHub's. Without it the Mac is `macos-26`: how macOS
  draws an app's window goes by the SDK it was linked with, and an older image has an older one.

A line may be changed all the same. Each of the files ends with a line that holds a sum of what `marrow ci` wrote, so when it is run again, after an update of
MarrowKit, it can tell:

| The file | `./marrow ci` |
|---|---|
| is not there, or nobody changed it | writes it |
| was changed by you, and marrow's own is what it was | keeps yours |
| was changed by you, and marrow's own is new | writes none of them, shows what it would take from yours (`-`) and bring (`+`), and ends with code 2 |

After the last, commit yours and run `./marrow ci --force`, which writes marrow's; or take over the lines you want by hand. A workflow written before
these files had that line, or by hand, is shown in the same way.