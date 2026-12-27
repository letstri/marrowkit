# marrow

From a program to an application people install: a bundle with its icon and Info.plist, signed, notarized, a zip, a
disk image, their checksums and the feed an updater reads. A program that calls it, `ship.blood` in the app's folder,
is the app's own command; what the app is, that file says once. Depends on nothing but `std`, and uses only tools that
come with macOS and its command line tools.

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

- **Resources** are files, folders or patterns: `*` is any part of one name, `?` one character, `**` any number of
  folders, and a name that begins with a dot is matched only by a pattern that writes it. A pattern that names nothing
  is refused. What it names keeps its path below the pattern's own folder.
- **Helpers** are programs beside the app's: `entry` is another main of the package, `file` a program there is already.
  Each has its own `entitlements` and none of the app's.
- **Entitlements** are true, a text or a list. One that Apple grants to a team (an app group, say) needs that team's
  Developer ID and profile: macOS does not start a program signed ad hoc with it.
- **`min_macos`** left empty is what the linker recorded. One older than a program of the bundle was built for is refused.
- **`dmg.background`** is a PNG exactly as large as the disk image's window, or twice that for a sharp screen.

## The command

```text
./marrow new ~/code/notes --name Notes --id com.example.notes    # from examples/tasks: a new app
./marrow doctor      # what this Mac lacks, each with how to get it
./marrow config      # the description as read, the file names, the Info.plist it will write
./marrow release     # dist/Notes.app, its zip, its disk image, SHA256SUMS.txt, the feed
./marrow release --identity "Developer ID Application: …" --profile notes-notary    # for other people's Macs
```

`./marrow` is a few lines of shell beside `package.blood` that run the program above, so the tool is the one the app's
`package.lock` pins. `./marrow help` lists every command and flag; [docs/SHIPPING.md](../docs/SHIPPING.md) is the whole
way, with what is proved and what is not.

- Each command is printed before it runs. The first that fails stops the rest, with its own output, and nothing is asked.
- Exit codes: 0 done, 1 a step failed, 2 refused before anything ran, 3 not signed in, 4 the other side not reached,
  5 a person must confirm. With `--json`, `cloud` prints one object and says the rest on stderr.
- **No secret passes through.** It takes no password, key or token, and opens no keychain: `--identity` and `--profile` are
  names, which `codesign` and `notarytool` look up.
- Helpers are signed before the bundle, always with the hardened runtime. With no identity all is signed ad hoc: it opens on
  the Mac that built it and is refused on another until its owner allows it.
- `publish` makes a draft release. Nobody sees it until a person publishes it on its page.

## Limits

- Apple silicon only, as Blood's `ui` is here. The App Store is not a target.
- The icon is one PNG, 1024 a side.
- A bundle holds no links: a hook that leaves one stops the build.
- Notarization was tried against stand-ins for Apple's tools, not with a real Developer ID.
- `cloud` and `publish` need GitHub's command line, `gh`, signed in.
