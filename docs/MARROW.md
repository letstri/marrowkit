# marrow

`./marrow build` makes an app people can install from any Blood app with a window: a signed bundle, a zip, a disk image,
checksums and the feed its updates come from; on Linux an AppImage and a .deb; on Windows an installer and a zip. Linux can make the macOS app too:
[how](MAC-ON-LINUX.md). It needs no account and no server but Apple's notary. What to know before others install the app: [signing and updates](SHIPPING.md).

## The command

| Command | What it does |
|---|---|
| `marrow new notes` | a new app; `marrow new .` gives marrow to the app in this folder |
| `marrow add table` | components, with the files and packages they need; with no name, the list |
| `marrow build` | in `dist`: the app, its zip, its disk image, checksums and the feed of its updates |
| `marrow release` | sign it and give it to people, where `"updates"` in `marrow.json` says; `--draft` gives it to nobody yet |
| `marrow rollback` | take back what people get now |
| `marrow status` | the app, its newest builds and what people get |
| `marrow ci` | write the file that has your CI build and release it; GitHub's by itself |
| `marrow doctor` | what this machine lacks, and how to get it; `--fix` installs it on Debian and Ubuntu |
| `marrow login` | MarrowKit Release; `marrow logout` forgets it |
| `marrow update` | the newest marrow; `marrow uninstall` takes it away |

`marrow help` is this list, and `marrow <command> --help` says a command's flags.

## How it runs

In an app's folder `marrow`, [installed](https://marrowkit.com/install) once, runs the app's own `./marrow`, which runs the version that the app's `package.lock`
pins. Nothing of the app is compiled for that, so it works while the app does not compile. Both have the same list, and what only the other can do is handed over.

- Each command is printed before it runs, and the first that fails stops the rest.
- `build` signs by itself: with the certificate in `APPLE_CERTIFICATE`, else with the one Developer ID of the keychain, else for this Mac alone, as
  `--ad-hoc` does. Of several it guesses none. [Every variable](https://marrowkit.com/guides/release#where-a-signature-comes-from).
- It never takes a password, a key or a token as a word, and prints none. What it needs of them is in a keychain of the run, deleted however that ends.
- `build` puts nothing anywhere: it ends by naming the files in `dist`. `release` does, and [where](#where-updates-come-from) is in `marrow.json`.

## Exit codes

| Code | Means |
|---|---|
| 0 | done |
| 1 | a step or the build failed; what failed said why |
| 2 | refused before anything was made: the message says what to change |
| 3 | not signed in where a command needs it |
| 4 | the other side was not reached: the same command may be tried again |
| 5 | a person has to confirm; kept for that, and given by nothing yet |
| 6 | the project has no window, and marrow makes apps with a window for now |
| 128 + n | ended by signal n |

A program that calls `./marrow` may count on [its form](https://github.com/wannabespace/marrowkit/blob/main/marrow/FORM.md).

## Adding components

`marrow add dialog table` copies them into `kit/`, in the app's namespace, with every file of the kit they name, and the packages
they stand on. The app need not compile for it: call a component first, then add it. They are of the same commit of MarrowKit as the app's marrow: fetched once as one archive, whose SHA-256 marrow carries, and
kept in `~/.cache/marrow`. The files are the app's from then on. `kit/kit.lock` holds the sum of each as it was given, so:

The app needs no `marrow.json` and no `./marrow` for it: with the installed `marrow`, any Blood app that uses `ui` will do, found from any folder
inside it. It is told when it runs another Blood than the kit is made with, and asked whether to pin that one. Where one line of the app's
own opens the window with `ui.app.Runner.open`, [the rest of the loop](KIT.md#starting-an-app-on-it)
is said to be missing until it is there.

| A file in `kit/` | `marrow add` |
|---|---|
| is not there, or nobody changed it | writes it |
| was changed by you, and only comes along | keeps yours |
| was changed by you, and you name it, or MarrowKit's is new | shows the difference and asks; with nobody to ask it writes nothing and ends with code 2 |

`--force` writes MarrowKit's.

`marrow add` is for components alone. A library that one stands on comes along with it; one your own code calls (`router`, `form`, `native` and
[the rest](PACKAGES.md#the-packages)) is added by Blood's own command, as Blood has no registry of packages yet:

```sh
blood pkg add https://github.com/wannabespace/marrowkit.git --path=router --branch=main
```

Some need more, such as `--caps` for what the library may reach. `marrow add route` adds nothing, ends with code 2 and prints the whole
command for the library named, at the commit the app has MarrowKit from. With a component beside it, nothing of either is written.

## Adding it to an app

In the app's folder:

```sh
marrow new .    # or: marrow new . --name Notes --id com.example.notes
```

The app has a window, a `version` in its `package.blood` and a pinned Blood (`blood toolchain use <version>`). It asks for the name people see and for the
bundle id. Nothing is written before all of that is seen to be right. Then the app has:

- in `package.blood`, one dependency and one grant, the grant in `workspace.blood` where the app is a member of one. Its other lines stay as they are;
- `marrow.json`, the description below with a name and a bundle id; `./marrow`; `AGENTS.md`, what a coding agent has to know, unless there is one; `dist/` in `.gitignore`; the lock.

The two lines, for whoever writes them by hand (`<source>` is the one MarrowKit's README gives, with
`marrow` as its `path`), after which `marrow new .` writes the rest:

```blood fragment
Dep { name: "marrow", <source>, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
Grant { via: ["marrow", "updater"], source: .Git { url: "https://github.com/wannabespace/marrowkit", path: "updater" }, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
```

What is there already is left as it is, so the command may be run again.

## The description

`marrow.json`, beside `package.blood`, says what a build cannot find out for itself. `name` and `id` are needed; the rest may be left out. The
program's name, version and entry stay in `package.blood`, and the build number is the count of commits, or `--build-number`.

### An example

```json
{
  "$schema": "https://marrowkit.com/marrow.schema.json",
  "name": "Notes",
  "id": "com.example.notes",
  "systems": ["mac", "linux"],
  "icon": "icon.png",
  "category": "public.app-category.productivity",
  "resources": [{ "from": "sounds", "to": "sounds" }],
  "schemes": ["notes"],
  "updates": { "github": "example/notes" }
}
```

`$schema` has an editor say what each field does, offer the ones there are and mark a mistake. marrow does not fetch it: it holds the file
against the schema it carries. [Every field](https://marrowkit.com/marrow#every-field) is there in words.

It is plain JSON, with no comments: every tool that reads JSON reads it, and what a field is for the schema says. Why your app has a value
belongs in the commit, or in a document of yours. A change to it is a change to the build, since `hooks` run commands: review it as code.

### A mistake in it

A mistake is refused before anything is built, as `marrow.json:<line>: <field>: <why>`, its place named down to the item:
`schemes[0]`, `helpers[1].entry`, `usage["NSCameraUsageDescription"]`. So are a field there is not and one that is said twice.

```blood
test "the README's refusals" {
    let app = App { name: "Notes", id: "notes", schemes: ["my notes"] }
    let found = problems(app)
    assert found.len() == 2 && found[0].0 == "id" && found[1].0 == "schemes[0]"
}
```

The schema is made of the types of [marrow/app.blood](../marrow/app.blood), by `node release/schema.ts`.

### Where updates come from

`"updates"` is an object with one of these. `marrow release` puts a version there, and installed copies look there. Left out, the app does not update itself.

| In `marrow.json` | What it is |
|---|---|
| `"updates": { "marrowkit": "<app id>" }` | [MarrowKit Release](https://marrowkit.com/release). `marrow release` writes the id for you |
| `"updates": { "github": "owner/repository" }` | the releases of a public repository on GitHub |
| `"updates": { "url": "https://example.com/notes/" }` | a folder on a server of yours: [what it has to do](https://github.com/wannabespace/marrowkit/blob/main/docs/SHIPPING.md#what-the-host-has-to-do) |

None of them or two at once is refused. An app for Linux or Windows has `"key"` beside it, the public half of [the key its releases are signed with](SHIPPING.md#linux): marrow makes
the key and writes it. The channel is no field: `--channel beta`, else `latest`.

### Patterns, hooks and entitlements

**Files named by a pattern**: `*` is any part of one name, `?` one character, `**` any number of folders, and a name that begins with a dot
is matched only by a pattern that writes it. A pattern that names nothing is refused. What it names keeps its path below the pattern's own folder.

**What a `before-build` hook makes** may be named as a resource, an icon or a helper's file: these are looked for after it. A hook is told `MARROW_STEP`, `MARROW_BUNDLE` (the application as it is laid out), `MARROW_DIST`, `MARROW_VERSION` and `MARROW_BUILD`.

**Entitlements** that Apple grants to a team (an app group, say) need that team's Developer ID and provisioning profile: macOS does not start a
program signed ad hoc with one.

## The steps of a build, for a CI of your own

`marrow ci` writes GitHub's file. Elsewhere `./marrow build` or `./marrow release` is the whole of it, and these are its steps, each to be run by itself. No list shows them.

| Step | Does |
|---|---|
| `./marrow build --app` | `dist/Notes.app` alone |
| `./marrow seal` | signs what is in `dist` |
| `./marrow notarize` | has Apple check it |
| `./marrow package` | the files people install, checksums, the feed |
| `./marrow pack` | the app unsigned, in `dist/packed/<target>`, [for a signer that runs nothing of yours](SHIPPING.md#built-here-signed-elsewhere) |
| `./marrow config` | the description as read, the file names, the Info.plist it will write |

## Limits

- Apps with a window, on macOS 15 or newer with Apple silicon, on Linux and, early, on [Windows](SHIPPING.md#windows). Intel Macs are not made. A Linux release is made on Linux, a Windows one on Windows. The App Store is not a target.
- A bundle holds no links: a hook that leaves one stops the build.
- `doctor --fix` is part of marrow, which Blood builds first: there has to be a clang already, of version 18 or newer on arm64 and 16 on x64. Ubuntu 24.04
  has one; Ubuntu 22.04 has not, and there `.github/install-linux.sh` is what begins.

## How it is proved

The proofs use stand-ins for Apple's tools and for GitHub. One app has been signed, notarized and released with it for real, on GitHub's machines.
