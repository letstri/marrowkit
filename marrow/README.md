# marrow

From a Blood app to an application people install: a bundle with its icon and Info.plist, signed, notarized, a zip, a
disk image, their checksums and the feed an updater reads. Any app written in Blood that opens a window will do, with
MarrowKit's components or without: for macOS on Apple silicon, and for Linux as an AppImage and a .deb. A program that calls it, `ship.blood` in the app's folder,
is the app's own command; what the app is, that file says once. Depends on `std` and on [update](../update), whose feed it
writes, and uses only tools that come with macOS and its command line tools; on Linux those that `./marrow doctor` names. Linux can make the macOS app too: [MAC-ON-LINUX.md](../docs/MAC-ON-LINUX.md).

## The description

`App` is what a build cannot find out for itself. `name` and `id` are needed; the rest has defaults, which
`blood show marrow.App` lists. The program's name, version and entry stay in `package.blood`, and the build number is the
count of commits.

```blood
namespace myapp.ship

// Notes, as an application. ./marrow runs this: ./marrow help lists what it does.
pub fn main() -> u8 {
    provide { std.sys.Host } {
        marrow.run(marrow.App {
            name: "Notes",
            id: "com.example.notes",
            icon: "icon.png",
            category: "public.app-category.productivity",
            resources: [marrow.Res { from: "fonts", to: "fonts" }],
            schemes: ["notes"],
        })
    }
}
```

A misspelt field or a wrong type is refused by the compiler at its line. A wrong value is refused before anything is
built, as `ship.blood:<line>: <field>: <why>`, its place named down to the item: `schemes[0]`, `helpers[1].entry`.

```blood
test "the README's refusals" {
    let app = App { name: "Notes", id: "notes", schemes: ["my notes"] }
    let found = problems(app)
    assert found.len() == 2 && found[0].field == "id" && found[1].field == "schemes[0]"
}
```

- **`systems`** is `[.Mac]` unless it says more. `[.Mac, .Linux]` is both, each released on itself. `linux` holds what only a Linux package
  says: the `key` updates are known by, which `./marrow key` writes there, a `maker` and a `summary` for the .deb, `categories` for the menu.
- **Resources** are files, folders or patterns: `*` is any part of one name, `?` one character, `**` any number of
  folders, and a name that begins with a dot is matched only by a pattern that writes it. A pattern that names nothing
  is refused. What it names keeps its path below the pattern's own folder.
- **Helpers** are programs beside the app's: `entry` is another main of the package, `file` a program there is already.
  Each has its own `entitlements` and none of the app's.
- **Entitlements** are true, a text or a list. One that Apple grants to a team (an app group, say) needs that team's
  Developer ID and profile: macOS does not start a program signed ad hoc with it.
- **The icon** is one PNG, 1024 a side, from which every size is made; or an `.icns`, or an `.iconset` folder of the ten sizes, each as it was drawn.
- **`lto`** is `"thin"` or `"full"`, for the program and its helpers; left empty it is Blood's own choice.
- **Hooks** are commands at a step. What a `BeforeBuild` hook makes may be named as a resource, an icon or a helper's file: these are looked
  for after it. `config` says which are not there yet.
- **`min_macos`** left empty is what the linker recorded. One older than a program of the bundle was built for is refused.
- **`dmg.background`** is a PNG exactly as large as the disk image's window, or twice that for a sharp screen.

## Adding it to an app

An app that exists needs one command, whatever it is made of, run in a clone of MarrowKit. Its repository is private today,
so only a GitHub account that was given access to it can clone it: nobody else can add `marrow` to an app yet.

```text
examples/tasks/marrow add ~/code/notes --id com.example.notes --kit <address>
```

`<address>` is that of MarrowKit's own repository, as its clone was given it. The app has a window, a `version` in its `package.blood` and a pinned Blood (`blood toolchain use <version>`). `--name` is the name people see,
else the package's; `--rev` a commit, else the clone's own, which has to be pushed. Nothing is written before all of that is seen to be right. Then the app has:

- in `package.blood`, one dependency and one grant, the grant in `workspace.blood` where the app is a member of one. Its other lines stay as they are;
- `ship.blood`, the description above with a name and an identifier; `./marrow`; `dist/` in `.gitignore`; the lock;
- the GitHub workflow with its two scripts, at the top of the repository: [Builds and releases on GitHub](../docs/GITHUB.md).

The two lines, for whoever writes them by hand (`<source>` is the one MarrowKit's README gives for the umbrella package, with
`marrow` as its `path`), after which `blood run <package>.ship.main -- launcher` writes `./marrow`, and `./marrow ci` the workflow:

```text
Dep { name: "marrow", <source>, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
Grant { via: ["marrow", "update"], caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
```

What is there already is left as it is, so the command may be run again. An app that has MarrowKit's umbrella package has
`marrow` with it, and its manifest is not touched. Without `--kit` the app fetches from the address the clone was made from; from a clone with commits that are not pushed, from its folder, which no other machine has.

## The command

```text
./marrow new ~/code/notes --name Notes --id com.example.notes    # from examples/tasks: a new app; --bare: with none of the kit
./marrow doctor      # what this Mac lacks, each with how to get it
./marrow config      # the description as read, the file names, the Info.plist it will write
./marrow dev         # the program, from its source
./marrow ci          # the GitHub workflow, written or written again: docs/GITHUB.md
./marrow release     # dist/Notes.app, its zip, its disk image, SHA256SUMS.txt, the feed
./marrow release --profile notes-notary    # for other people's Macs, signed by your Developer ID
./marrow key         # Linux: the key its releases are signed with, made once
./marrow rollback 42 --to old/latest-mac-arm64.json --identity "…"         # apps of build 42 go back; --from: the feed served now
```

`./marrow` is a few lines of shell beside `package.blood` that run the program above, so the tool is the one the app's
`package.lock` pins. `./marrow help` lists every command and flag; [docs/SHIPPING.md](../docs/SHIPPING.md) is the whole
way, with what is proved and what is not.

- Each command is printed before it runs. The first that fails stops the rest, with its own output, and nothing is asked.
- **Whole by itself.** It needs no account, no sign-in and no server of anyone's but Apple's notary. `publish`, for whoever
  wants it, speaks to GitHub. The feed and the files go to any host that serves a folder over https.
- **`doctor`** leads from nothing to an app for other people: what is missing, how each is made, and the one command to run next. It asks no
  keychain until `--profile`, `--identity` or `--keychain` says so.
- **The certificate**: with `--profile` and no `--identity` it takes the one Developer ID of this Mac, and guesses none of several.
  With neither, a release is ad hoc, on every Mac alike.
- **No secret passes through.** It takes no password or token, and a key only as the name of its file. Of the keychain it asks for the names of signing
  certificates, in `doctor` with one of those flags and where it has to pick one: `--identity` and `--profile` are
  names, which `codesign` and `notarytool` look up.
- Helpers are signed before the bundle, always with the hardened runtime. With no identity all is signed ad hoc: it opens on
  the Mac that built it and is refused on another until its owner allows it.
- `publish` makes a draft release. Nobody sees it until a person publishes it on its page.

## The form of ./marrow

Another program may find `./marrow` in a project, ask it what it does and hand it a command. It may count on this, and on
nothing else of the file:

- The first line is `#!/bin/sh`. The second begins with `# marrow 1:`, where 1 is the form; it goes up only when a caller
  that knew the one before would be wrong. Read both lines before running it: it is code of the project's.
- `./marrow --about --json` prints one line of JSON and ends, in a few milliseconds: nothing is built or fetched, and Blood need
  not be there. Members are only ever added.

  ```text
  {"marrow":1,"version":"0.1.0","program":"notes","commands":[{"name":"dev","args":"[-- args]","does":"run the program from its source"}, …]}
  ```

- It may be started from any folder; it goes to its own. Pass the arguments whole and in order.
- It takes no process between: the terminal, standard input and output are the caller's, and `dev` ends with the program's own
  exit code. SIGTERM sent to it ends it and what it runs. SIGINT and SIGHUP are to reach its process group, as a
  terminal's do; a step already handed to a tool of macOS may finish by itself.
- Exit codes:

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

- With `--json` a command that stops ends with one line: `{"ok": false, "code": 6, "error": "…", "next": "…"}`. Code 6 has two
  members more, `"cause": "noWindow"` and `"kind": "none"`. `doctor --json` that finds nothing missing ends with `{"ok": true, "kind": "window"}`.
- `kind` is `window` when `package.blood` names `ui.app` among its `deps`; `unknown` when it does not and has an `ffi` of its own,
  which may open one; else `none`. `doctor`, `build` and `release` stop at `none` before anything runs. The built program has
  the last word: one that links none of AppKit, Cocoa and SwiftUI, on Linux neither X11 nor Wayland, is `none`, and no bundle is laid out. A helper or a tool
  inside an app's bundle is not asked. A window that comes from another package needs `ui.app` named in the app's own `deps` too.

`./marrow launcher` writes the file again as the pinned version has it, and any command says when it is another's.

## The first app on a Mac with nothing installed

`marrow new` makes an app from MarrowKit's own example, so it runs in a clone of MarrowKit. With `--bare` the app is one window
on Blood's `ui`, with no component of the kit, and fetches `marrow` alone. Before it, in order:

1. **Apple's command line tools**: `xcode-select --install`, a window a person answers. They bring `git` and `clang`.
2. **Access to MarrowKit**, which is private: an account that may read its repository, and a credential `git` finds by itself,
   since Blood fetches packages with `git` and asks nothing. `gh auth login`, then `gh auth setup-git`.
3. **The clone**, and **Blood** at the version its `workspace.blood` pins: `sh install.sh --version 0.0.25` in the clone puts it in
   `~/.blood`, checked against its checksums. `~/.blood/bin` has to be on the `PATH`.
4. `examples/tasks/marrow new ~/code/notes --name Notes --id com.example.notes`, after `blood pkg fetch` there, once.

No Apple account is needed until an app is for other people. `doctor` says what is still missing.

## Limits

- Apps with a window, on macOS with Apple silicon and on Linux. Windows and Intel Macs are not made. A Linux release is made on Linux. The App Store is not a target.
- A bundle holds no links: a hook that leaves one stops the build.
- The proofs here notarize against stand-ins for Apple's tools, not with a real Developer ID, and start nothing on GitHub: they run the workflow's
  own shell on this Mac.
- `publish` needs GitHub's command line, `gh`, signed in.