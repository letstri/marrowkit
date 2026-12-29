# marrow

`./marrow build` makes an app people can install from any Blood app with a window: a signed bundle, a zip, a disk image,
checksums and the feed its updates come from; on Linux an AppImage and a .deb. Linux can make the macOS app too:
[how](../docs/MAC-ON-LINUX.md). It needs no account and no server but Apple's notary.

## The command

```sh
./marrow new ~/code/notes --name Notes --id com.example.notes    # from examples/tasks: a new app; --bare: with none of the kit
./marrow doctor      # what this Mac lacks, each with how to get it
./marrow config      # the description as read, the file names, the Info.plist it will write
./marrow ci          # the GitHub workflow, written or written again: docs/GITHUB.md
./marrow pack        # the app unsigned, in dist/packed/<target>, for a signer that runs nothing of yours: docs/SHIPPING.md
./marrow tools       # Debian and Ubuntu: install what the machine lacks
./marrow build       # dist/Notes.app, its zip, its disk image, SHA256SUMS.txt, the feed
./marrow build --app # dist/Notes.app alone
./marrow build --profile notes-notary    # for other people's Macs, signed by your Developer ID
./marrow key         # Linux: the key its releases are signed with, made once
./marrow rollback 42 --to old/latest-mac-arm64.json --identity "…"         # apps of build 42 go back; --from: the feed served now
```

`./marrow` runs the program that the app's `package.lock` pins. `./marrow help` lists every command and flag.

- Each command is printed before it runs, and the first that fails stops the rest.
- It never takes a password, a key or a token as a word: `--identity` and `--profile` are names, which macOS looks up in your keychain. On Linux, and
  for `--key`, they are files that only you may read.
- With `--profile` and no `--identity` it takes the one Developer ID of this Mac, and guesses none of several.
- It puts nothing anywhere: `build` ends by naming the files in `dist`. For a draft release on GitHub:
  `gh release create v0.1.0 --draft dist/Notes-0.1.0-arm64.dmg dist/Notes-0.1.0-arm64.zip`.

What to know before others install the app: [signing and updates](../docs/SHIPPING.md).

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

A program that calls `./marrow` may count on [its form](FORM.md).

## From a Mac with nothing on it

```sh
xcode-select --install                                    # Apple's command line tools: git and clang
git clone https://github.com/wannabespace/marrowkit.git && cd marrowkit
sh install.sh --version 0.0.25                            # Blood, into ~/.blood; put ~/.blood/bin on your PATH
blood pkg fetch                                          # once: what the clone stands on
examples/tasks/marrow new ~/code/notes --name Notes --id com.example.notes
```

`--bare` makes one window with none of the kit. No Apple account is needed until the app is for other people; `./marrow doctor` says what is missing.

## Adding it to an app

Run it in a clone of MarrowKit:

```sh
examples/tasks/marrow add ~/code/notes --id com.example.notes --kit <address>
```

`<address>` is that of MarrowKit's own repository, as its clone was given it. The app has a window, a `version` in its `package.blood` and a pinned Blood (`blood toolchain use <version>`). `--name` is the name people see,
else the package's; `--rev` a commit, else the clone's own, which has to be pushed. Nothing is written before all of that is seen to be right. Then the app has:

- in `package.blood`, one dependency and one grant, the grant in `workspace.blood` where the app is a member of one. Its other lines stay as they are;
- `ship.blood`, the description below with a name and an identifier; `./marrow`; `dist/` in `.gitignore`; the lock;
- the GitHub workflow with its two scripts, at the top of the repository: [Builds and releases on GitHub](../docs/GITHUB.md).

The two lines, for whoever writes them by hand (`<source>` is the one MarrowKit's README gives for the umbrella package, with
`marrow` as its `path`), after which `blood run <package>.ship.main -- launcher` writes `./marrow`, and `./marrow ci` the workflow:

```blood fragment
Dep { name: "marrow", <source>, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
Grant { via: ["marrow", "update"], caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
```

What is there already is left as it is, so the command may be run again. An app that has MarrowKit's umbrella package has
`marrow` with it, and its manifest is not touched. Without `--kit` the app fetches from the address the clone was made from; from a clone with commits that are not pushed, from its folder, which no other machine has.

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
            base_url: "https://example.com/notes/", // where its updates are served from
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

- **`systems`** is `[.Mac]` unless it says more. `[.Mac, .Linux]` is both. `linux` holds what only a Linux package says: the `key` updates are known by,
  which `./marrow key` writes there, a `maker` and a `summary` for the .deb, `categories` for the menu.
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

## Limits

- Apps with a window, on macOS with Apple silicon and on Linux. Windows and Intel Macs are not made. A Linux release is made on Linux. The App Store is not a target.
- A bundle holds no links: a hook that leaves one stops the build.
- The proofs use stand-ins for Apple's tools and for GitHub. One app has been signed, notarized and released with it for real, on GitHub's machines.
- `tools` is part of the app's own `ship.blood`, so Blood builds it first: there has to be a clang of version 16 or newer already. GitHub's Ubuntu 24.04 has
  one; Ubuntu 22.04 has not, and there `.github/install-linux.sh` is what begins.
