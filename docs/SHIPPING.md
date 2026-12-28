# Shipping

How a Blood app becomes an application people install: built, signed, packaged, released and updated. A Blood
app is any app written in Blood, with MarrowKit's components or without; today that is one with a window, for macOS on
Apple silicon and for Linux on x86_64 and arm64. What is said of a Mac below is said of Linux in section 17. Every figure and citation below was read on 2026-12-27, those
of Linux on 2026-12-28.

The command is `marrow`, a script beside an app's `package.blood`, and the package `marrow` it runs.

## 1. What a person types

From an empty folder to a disk image:

```text
git clone <MarrowKit> && cd marrowkit
examples/tasks/marrow new ~/code/notes --name Notes --id com.example.notes
cd ~/code/notes
./marrow doctor        # what this Mac lacks, each with how to get it
./marrow dev           # the window, from source
./marrow release       # dist/Notes.app, Notes-0.1.0-arm64.zip, .dmg, SHA256SUMS.txt, the feed
```

An app that exists is given `marrow`, with its workflow, by one command: `examples/tasks/marrow add <folder> --id <its identifier>`
([marrow/README.md](../marrow/README.md)).

For other people's Macs (section 4): `./marrow release --profile notes-notary`, which signs with the one Developer ID of
this Mac; where there are several, `--identity` names one.

| Command | Does one thing |
|---|---|
| `new <folder>` | a new app from the example: sources and kit under the new name, fonts, icon, `ship.blood`, the workflow, `AGENTS.md`, the lock; with `--bare`, one window on Blood's `ui` and nothing of the kit but `marrow` |
| `add <folder>` | `marrow` in an app that exists, made with the kit or not: its dependency and grant, `ship.blood`, `./marrow`, the lock, the workflow; what is there stays |
| `dev [-- args]` | `blood run` of the entry |
| `build` | `dist/<Name>.app`: release build, icon, resources, helpers, Info.plist, hooks, ad hoc signature with the hardened runtime |
| `sign` | signs again as `--identity`, helpers first, then verifies |
| `notarize` | the notary with `--profile`, staple, `stapler validate`, `spctl` |
| `key` | makes the key Linux releases are signed with, once, and writes its public half into `ship.blood` (section 17) |
| `package` | the zip, the disk image with its window laid out, checksums, the feed and its signature |
| `release` | build, sign, notarize, package, in that order; ad hoc when no identity is given |
| `doctor` | whether the project has a window, what is missing on this Mac, how to get it, and the command to run next; asks the keychain and the notary only when `--profile` or `--identity` names something |
| `config` | the description as read, the file names, the Info.plist it will write |
| `ci` | writes the GitHub workflow and its two scripts at the top of the app's repository, or again; what a person changed is kept, or shown beside what is new ([GITHUB.md](GITHUB.md)) |
| `rollback <build> --to <feed> --from <feed>` | signs a feed that has apps of that build go back to the release whose feed is named (section 6) |
| `launcher` | writes `./marrow` again, as the pinned version has it |
| `publish` | attaches `dist`'s files to a **draft** release; nothing is uploaded without this command |

**Only apps with a window, for now.** `doctor` and the start of `build` and `release` read `package.blood`: without `ui.app`, and with no
`ffi` of its own that could open a window, they stop with exit 6 and say so. After the build the program decides: one that does not link AppKit
is never made a bundle. The three kinds are `window`, `none` and `unknown` ([marrow/README.md](../marrow/README.md)).

Every command prints each command it runs before running it, stops at the first failure with that
command's own output, and asks no question.

**Where it lives.** `marrow` is a Blood package in MarrowKit's repository, fetched with the kit or alone and pinned by
`package.lock` like the rest: no npm, no installer. It, `update` and `native` depend on no component and no other
package of the kit; only `new` without `--bare` copies them. An app has a script `./marrow` of a few lines that
runs `blood run <app>.ship.main -- "$@"`: a second `main` of the app, in `ship.blood`, which calls
`marrow.run(App { … })`. Its form is a contract, written in [marrow/README.md](../marrow/README.md): how
another program knows it, asks it `--about --json` without a build, and what its exit codes mean. The first run compiles it (10 s measured); later ones start in 0.3 s.
The app's own program has its own entry and does not call the tool.

**The universal `marrow`.** One command that installs alike on every system is made elsewhere. It finds
the project's `./marrow` from the current folder upwards and hands it every local command whole; what
it does itself is `marrow cloud …`: building on a Mac somewhere else, following a build, fetching what
it made, releasing it. None of that is planned here. `./marrow` stays the pinned tool of its project.

**Two ways, one description.** A person does all of it on their own Mac with `./marrow`: no account, no
sign-in, no server but Apple's notary, and the feed and files on any host of theirs. Or they build
through a cloud with the universal one. Both read the same `ship.blood` and run the same `./marrow`.

Going from one way to the other changes one line at most, `base_url`, where updates come from. For apps
already installed that line is not changed: it stands in their bundle under the signature. So:

- The old address has to go on answering until they have moved: put the first release with the new address
  there as well, signed feed and files, and leave it. An app takes it, and asks the new address from then
  on. Or have the old address redirect to the new one, which apps follow for the feed as for the files.
  An address on a domain of one's own that redirects never changes at all.
- **The same Developer ID team has to sign.** An installed app takes nothing from another: a cloud signs with the
  person's own certificate, a new one of the same team being as good. After a change of team people
  download the app once by hand.
- The app's `id` and the `channel` stay, and the build number goes on rising: it is the count of
  commits either way, so both ways build the same history. A feed dated before the last one
  an app believed is no news to it.

Rejected: a shell script (the prior art was one: it cannot check a description and grows by
copying); a global binary that does the work (its version drifts from the one an app is locked to; the universal
one does none of it); a `main` inside
`marrow` itself (Blood refuses a fetched library's `main` that provides a host layer).

Two traps met and handled: a `blood` started by a program that `blood run` runs does not switch to
the pinned compiler unless `BLOOD_TOOLCHAIN_ACTIVE` is taken out of its environment; and a fetched
package must name exactly the capabilities it uses (files, processes, the terminal, the
environment: never the network), which the app then grants.

## 2. One description

`package.blood` keeps what Blood already holds: the program's name, its `version` and its `entry`.
`ship.blood` holds the rest, as a Blood value:

```text
namespace notes.ship

pub fn main() -> u8 {
    provide { std.sys.Host } {
        marrow.run(marrow.App {
            name: "Notes",
            id: "com.example.notes",
            icon: "icon.png",                                  // one PNG, 1024 a side; or an .icns, or an .iconset
            category: "public.app-category.productivity",
            min_macos: "15.0",
            resources: [marrow.Res { from: "fonts", to: "fonts" }],
            helpers: [marrow.Helper { name: "notes-sync", entry: "notes.sync.main" }],
            schemes: ["notes"],
            documents: [marrow.Document { name: "Note", extensions: ["note"], uti: "com.example.notes.note" }],
            usage: [marrow.Usage { key: "NSCameraUsageDescription", why: "To scan a page into a note." }],
            entitlements: [marrow.Entitlement { key: "com.apple.security.device.camera" }],
            artifact: "{name}-{version}-{arch}.{ext}",
            hooks: [marrow.Hook { at: marrow.Step.AfterBundle, run: ["sh", "tools/after.sh"] }],
            channel: "latest",
        })
    }
}
```

Only `name` and `id` are required. The build number is the count of commits, or `--build-number`.

**Checked twice, by line.** Its shape (a misspelt field, a wrong type, a missing brace) is refused
by Blood's own compiler at its line, before anything runs. Its values (an identifier that is not
one, a file that is not there, a usage key with no sentence, a scheme with a space) are refused by
`marrow` as `ship.blood:<line>: <field>: <why>`, the field written down to the item (`helpers[1].entry`), all of them at
once and before anything is built. The files it names are looked for before anything runs or, where there is a
`BeforeBuild` hook, after it, since it may make them. Two can only be told after the compiler has run: a helper's entry that does not
build, and a `min_macos` older than what the programs were built for. `blood show marrow.App` is the schema, with every default.

Rejected: TOML or JSON (a second syntax, a parser and a schema to keep, errors to place by hand);
more fields in `package.blood` (that file is Blood's).

**Finding resources.** `native.resources()` is `Contents/Resources/` when the program runs inside
a bundle and empty, the folder it was started in, when it runs bare; a path written as
`native.resources()` followed by `fonts/…` is right both ways. A bundle cannot write beside itself:
`native.support(id)` is the person's Application Support folder for it.

## 3. What a build is

`dist/<Name>.app` holds `Contents/MacOS/<program>` (a release build; its dSYM is kept beside the
bundle, never inside), helpers beside it, `Contents/Resources` (`AppIcon.icns` made with `sips` and
`iconutil` from the one PNG, or as it was drawn, from an `.icns` or an `.iconset`; then the resources), `Info.plist` and `PkgInfo`. `lto` asks Blood for link-time
optimization, `"thin"` or `"full"`. A `blood` that a hook starts is the one its own folder pins. Only tools that come
with macOS and its command line tools are used: `codesign`, `hdiutil`, `ditto`, `plutil`, `sips`,
`iconutil`, `vtool`, `shasum`.

The disk image's window (its size, the icons' size, where the app and Applications stand) is a
`.DS_Store` written whole by `marrow`, with no Finder scripting, so it is made the same on a
machine with no desktop. A picture behind it (`dmg.background`) is found by an alias record holding the numbers the image's
own file system gave the picture, so such an image is made writable first, attached out of sight and then compressed.

A helper has its own entitlements and none of the app's. Links are refused anywhere in the bundle, since the updater
refuses an archive that holds one. The build number is digits only, and a clone with only some of its commits is refused
unless `--build-number` says one: a number too low would be an update nobody gets.

## 4. Signing

- **Ad hoc by default.** Every build is signed `-` with the hardened runtime: Apple silicon runs nothing unsigned.
- **Developer ID by name.** `--identity` or `MARROW_IDENTITY`; `codesign` finds the key in the
  keychain. Always `--options runtime`, a secure timestamp, the description's entitlements.
- **Inside out.** Each helper is signed, then the bundle. `--deep` is used to verify, never to sign.
- **The notary.** `xcrun notarytool submit --keychain-profile <name> --wait`, stopped unless it
  says Accepted; then `stapler staple`. The disk image is signed, notarized and stapled too.
- **Verification is a step.** `codesign --verify --strict --deep`, `stapler validate` and
  `spctl --assess` for the app and for the image, `hdiutil verify`. A failure stops the release.
- **No secret passes through.** `marrow` takes no password, key or token as an argument, opens no
  keychain and stores nothing. The identity is a name; macOS is asked for those names in `doctor` when a flag says so, and where
  a command cannot do without a Developer ID and was given none. The notary profile is a name, made once by
  the person with Apple's own command, `xcrun notarytool store-credentials <name>`. In CI both come
  from the CI's secret store into a keychain made for that run and deleted at its end (section 8).

**What an ad hoc build means for whoever downloads it.** It opens on the Mac that built it.
Downloaded to another Mac, macOS refuses it, and since macOS 15 a Control-click no longer
overrides that: the person must go to System Settings, Privacy & Security, Open Anyway
([Apple, 2024-08-06](https://developer.apple.com/news/?id=saqachfa)). Ad hoc is for the maker and
for testers who accept that. An ad hoc build does not update itself (section 6).

## 5. The Mac App Store: later

Not in the first version. Missing, each a known piece: the App Sandbox entitlement, which the
store requires ([App Sandbox](https://developer.apple.com/documentation/security/app-sandbox)); an
embedded provisioning profile; signing as Apple Distribution; a `.pkg` made by `productbuild` and
signed with the installer identity; the upload; and an app that never updates itself there. The
kit has first to be shown to run sandboxed (fonts, the child processes of `flow.Jobs`, files):
that test is the first step when the store is wanted.

## 6. Updates: in the first version, signed, with a way back

**Recommendation: a small updater of our own, package `update`, built on the system's own tools,
whose root of trust is the Developer ID that already signs the app.**

- **The feed.** `<channel>-mac-<arch>.json` beside the files: `feed`, `id`, `name`, `channel`,
  `version`, `build`, `date`, `os`, `arch`, `min_os`, `notes` (plain text), `rollout`, `withdrawn`
  (builds taken back) and `files` (each `url`, `size`, `sha256`). A file's `url` is its bare name unless
  the description gives `base_url`, so the feed and its files are served alike by a plain file
  server or by any host the maker names. The app asks `base_url` + the feed's name: any https folder
  ending in `/`, of whose path nothing is assumed. `base_url` and `channel` stand in the bundle's
  Info.plist, under its signature. For trying it on one Mac, `http://127.0.0.1:<port>/` is taken too.
- **A signature apart from the transport.** `<feed>.sig` is a detached code signature of the feed by
  the identity that signs the app, under the identifier `<app's id>.feed.<SHA-256 of the feed>`. The
  app checks it by the rule its own signature sets, with that identifier in place of its own: so it
  is good for these bytes alone, of this app alone, and an app's signature is no feed's. Then
  the zip is held to the feed's size and SHA-256, and the bundle to **the app's own designated
  requirement**, the feed's version and build, and Apple's notary (`codesign --check-notarization`,
  when the signer is a Developer ID; asked once, as the release is laid out, so that nothing after it waits for a network). The host is never trusted: HTTPS is used and relied on for
  nothing. A host has to serve the feed's bytes unchanged, and the feed and its signature as a pair.
- **Which feed is news.** The app keeps the date of the newest feed it believed, for each channel. An
  older one is no news and no alarm: a host that serves an earlier release again stops the newer
  one from spreading and moves nobody down.
- **Addresses that last, and redirects.** A feed names lasting addresses. A host may answer one
  with a redirect to a short-lived address (storage that signs its links does); the updater
  follows redirects to any host, since the host proves nothing. A download cut off is taken up
  again from the **lasting** address with a `Range` from the bytes held, so it survives a
  short-lived address that has expired; a host that ignores the range starts it over; the hash is
  checked over the whole file at the end either way.
- **The key is the person's.** The Developer ID in their keychain: no second key to make, lose or
  leak, and Apple can revoke it.
- **Never down by accident.** A build number not above the running one is ignored, unless the
  signed feed names the running build in `withdrawn`. `marrow rollback 42 --to <the earlier release's
  feed> --from <the feed served now>` signs such a feed: the earlier release, dated now, for everyone. The earlier files must
  still be served. It refuses without an identity; when the earlier feed, or the one it takes the place of (`--from`, else
  the one in `dist`), is not signed by the very signer that signs now, by the rule an installed app would hold it to; and
  when its date would not be after both, since apps would then ignore it.
- **A way back on the Mac.** The swap is one atomic exchange of two folders on one disk, so at no
  moment is the app missing. The old build waits in the new one's place until the new one says it is
  well: its loop ran for five seconds, or it quit in good order. One that ends before is swapped back
  by the old build's process, which has watched it, and is not tried again. The old build is proved before that swap and
  again where it stands. If it is no longer whole it is not started: the new build stays in its place, and a window of the
  system's own says that it did not start well and that the app is to be downloaded again. After a power cut
  the new build's next start is watched the same way, by a process of its own.
- **Rollout.** `rollout` is a share in a hundred; an install takes the update by itself when its own
  random number, kept on the Mac and mixed with the build's, falls under it. `marrow release --rollout
  steps` signs the feed for 5, 25 and 50 beside the whole (`<channel>-mac-<arch>.rollout-5.json`…), all
  of one date, so that a host goes from one to the next, or back, by serving another file, with
  no key. A person who asks is given it at any share but 0, which holds a release back.
- **Restart always brings an app back.** Two locks keep an app's own processes apart: one for a download, one for what
  stands on the disk, which is never held while the network is asked. If that one is not to be had in ten seconds, or the
  update cannot be taken after all, the app starts again as it was. Only one that was itself changed does not, with a
  window that says so.
- **Tools.** `/usr/bin/curl` as a child (the system's TLS; `--location`, `--continue-at`),
  `shasum`, `zipinfo`, `ditto -x -k`, `codesign` and an atomic exchange. None of Blood's own TLS or
  signature code is used.
- **Refusals said plainly.** An ad hoc build, an app run from a disk image or a place it cannot
  write: no update, and one sentence saying why, to a person who asked.
- **Nothing shown until there is something to do.** The package gives a state and small default
  words; how they look is the app's own.

### What an attacker could and could not do

The last column says what holds each line: "proof" is `proof/update.ts`, against a host, an archive, a disk and a maker made
for it. Each protection the proof names was taken out in turn, and the proof failed each time. Its host is this
Mac over http, where that one scheme is allowed as https alone is elsewhere.

| Who, and what they try | Could | Could not | Held by |
|---|---|---|---|
| On the network, or the host itself: change the feed, the signature or a file | keep the app from updating; have it fetch a wrong file twice | have anything of theirs unpacked or run: the feed fails its signature before a word of it is used, the zip its hash before it is opened, though it be another release of the maker's | proof |
| The same: serve an older feed, or none | keep an app at its version unnoticed (the news has no time limit) | move an app down: an older feed is ignored, an older build needs a newer feed that names the running one | proof |
| The same: serve the feed for everyone where the maker meant one for a share | have everyone take it at once: a share is advice to the host, not a limit on it | | no test: it is so |
| The same: another app's feed or signature, or another channel's | nothing | pass: the identifier and the feed's own members both have to agree | proof |
| The same: a feed signed by another put before the maker, to go back to | nothing | have `marrow rollback` sign a word of it | proof |
| A redirect to a file of the Mac, to another scheme, or round and round | nothing | have it followed: https alone, five at most | proof, but that http is refused elsewhere |
| A file that never ends | up to the feed's size on the disk, twice | more: the size is signed and curl stops at it | proof |
| The archive: a path that climbs out, a path from the root, a link, a second thing in it, a list that says other than it holds | only the maker could sign for one | write outside the app's own folder: the list is read first, and what was laid out is looked at again | proof, each of the two alone |
| Another maker with a Developer ID, or an ad hoc signature | nothing | take the app's place: the requirement names the maker and the app | proof, with stand-in makers |
| The maker's other app, another build than the feed says, a helper inside changed | nothing | pass: identifier, version and build are all in the rule, and every program in the bundle is proved | proof |
| A program of the same person: change the release while it waits, or the old build while it does | keep an app from its update, or from its way back; make a good build look as if it failed | have it started by the updater after its last proof said no: each is proved before the swap and again where it stands | proof |
| The same, after that last proof, through a file it holds open | change what it wrote to, as it may change any file of that person's | | no test: nothing here can stop it |
| The same: a link, or a second name, where the updater keeps its files | keep the app from updating | have it write or remove through one that stands there when it looks. One put there between that look and curl's start is written through: only where that program could write itself | proof, but for the moment between |
| The same: a second copy of the app, or another start of it | make a restart wait ten seconds | keep an app that quit for a restart from coming back, or end another copy's trial | proof |
| Another user of the Mac | nothing: the folder is the person's alone (0700) | read or change what waits | no test: it takes a second account |
| Whoever has the maker's certificate and the host | everything the maker can, until Apple revokes it | reach a Mac without the notary's look at it, when it is a Developer ID | no test: it takes a real Developer ID |

And what goes wrong with nobody meaning it: a full disk (found before the download, or as it fills: half a
file is removed; full to the last byte while a build is on trial: a megabyte kept beside it is given up for the way back), no right to the folder, another disk,
a build that falls as it starts, the power cut before the swap or while the new build is on trial. In each the app is as it
was, or the next start puts it right.

Known and accepted:

- **The gap at the swap.** From the swap until codesign has read the bundle again, a person who opens the app opens it before
  that last proof: 33 ms for a bundle of 2 MB, 0.3 s for one of 600 MB, on this Mac. The notary is not asked in it. A
  bundle changed there can only be the work of a program of the same person's in the instant before. No app can close
  that gap for itself; a helper with more rights could, at the price of one.
- **macOS keeps other programs from changing an app in Applications, and not from changing Application Support**, where a
  release and the old build wait. So an app that updates itself is as safe as that folder is until the last proof, which is why
  there is one where it stands.
- A build that starts well and breaks later is the maker's to take back. A copy opened twice goes on running the old build in its
  second window until that is closed.
- A new build that falls before it opens its `Updates`, and whose first watcher was lost to a power cut in that same trial, is not
  swapped back: nothing of ours runs. To watch for that would take a process at every start of every app, for a
  build that never starts at all; the person downloads the app again. An app opens `Updates` first thing in `main`.
- A signature's look at a bundle does not see extended attributes, file modes or a missing hardened runtime; the last is the notary's to refuse.

### What whoever serves the files has to keep to

A host needs no key and is believed in nothing, but four things have to be so or updates stop. The feed and its `.sig` are one
pair, replaced together: a cache that gives one from before and one from after makes every app say that the news is not
its maker's. The bytes are exact: nothing minified, re-encoded or compressed on the way. Each app has a folder of its own, since a feed's
name holds its channel and not its app. And one signing team stands for one customer: the rule an installed app keeps
names the team and the app, so a team shared between customers could sign for any of them. A rollback needs the maker's
signature at that moment, and so cannot be done by the host alone; what it can do without one is go between
feeds of one date that were signed together. It is told no version, install or person: only an address, asked by curl.

| Rejected for the first version | Why |
|---|---|
| Sparkle 2 | The mature choice, with its own EdDSA key, deltas and phased rollout ([documentation](https://sparkle-project.org/documentation/)). It is a framework to fetch, embed and sign inside out with its XPC services, driven from Objective-C: a binary dependency, a bridge and a second key to keep. Worth it when deltas matter; a download here is 1.9 MB. |
| Homebrew cask | A second channel, not an updater. homebrew/cask asks that an app be notarized and notable ([policy](https://docs.brew.sh/Acceptable-Casks)); a tap of one's own works at once. Later, as a file `release` writes. |
| None at first | The owner's own products need it now. |
| A second signing key (Ed25519) | On a Mac: a key file to guard, and signature code that is not Apple's. On Linux there is no other way (section 17). |

Its risk is the usual one: an updater is the code that replaces the app. So it stays small, asks
Apple's verifiers instead of imitating them, has a test for each refusal, and is reviewed by a second pair of eyes before a product
ships with it (step 6).

## 7. What Electron gives an app, and where Blood and MarrowKit stand

What Blood's `ui` gives was read by searching its macOS shell's source for each API; "none found"
means that search found nothing. Step 4 puts a test behind each row.

| Need | Blood's `ui` | The kit | `native` should give | First release |
|---|---|---|---|---|
| Menu bar | yes | `menu` (in a window) | nothing | as is |
| Window state | frame calls | — | size and place kept per window | yes |
| Clipboard | text | copy in fields and selections | images and files, later | text |
| Resources, support folder | — | — | `resources`, `bundled`, `support` (written) | yes |
| Open and save panels, alerts | none found | `dialog` (in a window) | NSOpenPanel, NSSavePanel | yes |
| Deep links, open at file | none found | — | what the app was opened with, at launch and while it runs | yes: the description already declares them |
| Secure storage | none found | — | Keychain generic passwords: set, get, delete | yes |
| Updates | — | — | package `update` (section 6), written | yes |
| Single instance | — | — | nothing for a bundle (Launch Services does it) | as is |
| Notifications | none found | toasts (in a window) | UserNotifications: ask, post, a click's target | later |
| Dock badge | none found | — | one call | later |
| Launch at login | none found | — | SMAppService | later |
| Tray | none found | — | a status item with a menu | later |
| Global shortcuts | window shortcuts only | — | system hot keys | later |
| Crash reports | — | — | macOS writes its own reports; the dSYM is kept (done); reading and sending them later | dSYM only |
| A web view | — | — | left out: it is a browser inside, which this kit is not | no |

First release, few: resources (done), window state, opened-with, panels, Keychain, updates.

**Before a large product now on Electron and React could move**, in the order it matters:

| Missing | State |
|---|---|
| Windows | large, and not ours: Blood's `ui` has a shell for it; nothing of the kit is built or tested there |
| Linux | built, packaged and opened (section 17); what `native` has yet to give, it has yet to give there too |
| Updates, signed | written (`update`), proved with a stand-in maker; its review and a real Developer ID are left |
| Deep links, secure storage, panels | small each |
| Notifications | small |
| Intel Macs | small: it builds for x86_64 (section 9), not yet run |
| Large tables | medium: a windowed list exists; columns, sorting, resizing and selection as one component do not |
| Charts | medium: nothing in the kit; the drawing is there |
| A code editor | large: `edit` is a text editor's model; gutters, folding, several carets, highlighting wired in and language servers are not there |
| Web views | not foreseen |
| Accessibility, input methods, right-to-left at a product's depth | unknown: held by the kit's own tests only |

## 8. CI

How a person sets it up, with each secret and how to make it, is one page: [GITHUB.md](GITHUB.md). This section is why it is as it is.
`marrow new`, `marrow add` and `marrow ci` write one workflow, `.github/workflows/build.yml`, which runs the same
`./marrow release`, and beside it Blood's installer and the script of its last job:

- **Started** by hand (`workflow_dispatch`, all inputs optional: `sign`, `publish`, `channel`, empty for the
  description's, `build`, an id its starter gives, which the run then carries in its name, and `upload`, where the last
  job gives the files), by a tag `v*` (signed and drafted, or not signed where the variable `MARROW_UNSIGNED` says so) or by
  `gh workflow run build.yml`. From a phone: GitHub's
  mobile app runs such workflows
  ([changelog, 2024-07-30](https://github.blog/changelog/2024-07-30-run-workflows-set-as-workflow_dispatch-manually/));
  whether it shows the inputs is not documented, so each defaults to the safe answer. A build
  carries its channel under its signature, so it cannot be released to another one afterwards.
- **Result**: the files as the run's artifact, or a **draft** release, whose page opens on a phone. The crash symbols are an
  artifact of their own, so that no release carries them.
- **Jobs**: `mac` (ad hoc, no secrets), `mac-signed` (environment `release`), `draft` (the only one
  with `contents: write`), `give` (the only one with `id-token: write`: it runs when `upload` is given, checks out one script
  and runs no program of the app's). An app for Linux has `linux` and `linux-signed` too, each for two processors (section 17).
- **The machine** is `macos-26`: how macOS draws a window goes by the SDK the app was linked with, and an older image has an older one.
- **A new machine has nothing**: the version of Blood is read from `workspace.blood`, the app's or one above it, else from
  `package.blood`; `blood pkg fetch` comes before the first `blood run`, which refuses packages it has not fetched.
- **Slow releases**: the signed job signs the feed for each share (`--rollout steps`), so a host may go from one to the next with no key.
- **Written again**: each file ends with a sum of what stands before it, by which `marrow ci` tells one nobody touched from one a person
  changed. It merges nothing: a changed file is kept, or shown beside what is new and left until `--force`.
- **Whoever may push can sign.** A branch carries its own copy of the workflow, which may ask for the environment and run
  anything beside the secrets; so may a tag `v*`. So the environment is to be open to the default branch and tags `v*` alone
  (Settings, Environments, release, Deployment branches and tags), with rulesets that say who may push those: the
  workflow's first lines and `marrow ci` say so, and nothing here can check it. What is left then: a person who may push to the
  default branch or push such a tag can have any commit signed and notarized as the maker, and can read the secrets by a
  change to the workflow. Reviewers on the branch, and on the environment where the plan has them, are the bound. Anyone else
  who may push can still run the unsigned job, and read `KIT_TOKEN` with a branch of their own: a secret of the
  repository, which is why it reads one repository and no more. The compiler is fetched in the job that later signs, so its
  release page is trusted as the actions are.
- **Secrets**: five, in the environment `release`: the Developer ID as a `.p12` with its password,
  and an App Store Connect team key with its id and issuer. They go into a keychain created for
  the run with a random password, put first in the user's search list, since `codesign` finds a key nowhere else whatever
  `--keychain` says, and deleted in a step that always runs, which takes it out of the list. A signed run that lacks one of the five stops at once and names it. The two key files are removed however the step ends, and no password is a word of a command, which other accounts
  of a runner could read in the list of processes: `security` reads them from its input (`proof/ship.ts`). Required reviewers on an environment are not available to private repositories below
  GitHub Enterprise ([environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments));
  on Team, limit the environment to protected tags and branches.
- **Forks**: there is no `pull_request` trigger, so a fork's code never runs beside the secrets.
- **Pinned**: every action by its commit; `permissions: contents: read` unless a job says more.
- **A private repository to fetch from**, as MarrowKit's is: Blood fetches packages with `git` and lets only a credential helper answer
  for it. On a Mac: `gh auth setup-git`, as Blood's own guide says. In Actions: the secret
  `KIT_TOKEN`, a fine-grained token with Contents: read on that repository alone, handed to
  `gh auth setup-git` in that step's environment. The proofs here use no private remote and start nothing on GitHub: a first app was released this way on GitHub's machines, with
  the steps that now stand in the workflow written into its own by hand.
- **A runner of one's own**: the repository variable `MARROW_RUNNER` names it (section 10).

Starting such a build from any system and following it is `marrow cloud`, which the universal `marrow` has
(section 1); `./marrow` has nothing of that name.

Shipping to users stays a person's act: an agent may build and draft; a draft is published on its
page. A new app's `AGENTS.md` says all of this in a page written for an agent.

## 9. Platforms, honestly

- **macOS on Apple silicon**: the only platform built, signed, opened and measured.
- **Least macOS 15.0**: what the linker records in a program built on Blood's `ui`.
- **Intel Macs**: on Blood 0.0.24 `blood build --target x86_64-apple-darwin` **builds** the example
  (the assembler failure known before is gone) and `lipo` joins the two into one universal
  program of 4.7 MB. It was **not run**: this Mac has no Rosetta. GitHub has Intel Mac runners
  until its macOS 15 image retires. Step 9 runs it there before `universal` is offered.
- **Linux**: section 17. It is built on Linux: the example does not cross-build from a Mac.
- **macOS from Linux**: an app with no C or Objective-C of its own, for Apple silicon, from its program to the notarized disk image: [MAC-ON-LINUX.md](MAC-ON-LINUX.md).
- **Windows**: refused from a Mac, and nothing was tried on Windows itself. What would have to be true: this repository's gate
  green on its runner, a window opened and driven there, and that system's own installer and signing. Not now.

## 10. What building costs, at one organisation's size

GitHub Team, private repositories
([billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions),
[prices](https://docs.github.com/en/billing/reference/actions-runner-pricing)): included use is
$18 a month; a standard Mac runner is $0.062 a minute, a Linux one $0.006, each job rounded up to
a minute. Public repositories pay nothing for standard runners.

A release took 34 s on this Mac. On a hosted runner, with the checkout, the compiler and a cold
build, count 4 to 8 minutes until the first run says better: $0.25 to $0.50 a build. Forty builds
a month are $10 to $20, at or just past what is included.

A Mac of one's own as a self-hosted runner costs no minutes today (a per-minute platform charge
for them was announced for 2026 and postponed, not withdrawn). Its limits, which are GitHub's own
warnings ([secure use](https://docs.github.com/en/actions/reference/security/secure-use)): a job
does not get a clean machine, so what one leaves the next finds; never attach it to a public
repository; put it in a runner group limited to the organisation's own repositories; run it as a
user of its own that holds nobody's keychain; keep the runner current. For a few private apps of
one organisation it is the cheap and reasonable choice, and the hosted runner the clean one. The
workflow serves both.

## 11. What electron-builder does, and what ours does

From its documentation, release 26 ([docs](https://www.electron.build/)).

| electron-builder | Ours | When |
|---|---|---|
| One configuration with defaults and a schema | `ship.blood`: two required fields; the compiler is the schema | first |
| Targets `dir`, `zip`, `dmg` | the `.app`, a zip and a dmg, always all three | first |
| DMG window, icon size and places | written as a `.DS_Store`, with no Finder | first |
| DMG background, licence, other formats | `dmg.background`; the rest never | first, never |
| `pkg`, `mas` | with the App Store | later |
| Icon from one image | one 1024 PNG; SVG never (it needs a renderer) | first |
| Extra resources, with patterns | files, folders and patterns | first |
| File associations, protocols | `documents` with the type declared, `schemes` | first |
| Artifact names by template | `artifact` | first |
| Version and build number | the version from `package.blood`, the build from commits or a flag | first |
| Going back to an earlier release | `rollback`, signed; and a build that does not start is swapped back by itself | first |
| Hooks, a dozen, as functions | four steps, as commands with the facts in their environment | first |
| Signing: identity, hardened runtime, entitlements, children | by name; the runtime always; helpers first, each with its own entitlements | first |
| Notarization, from secrets in the environment | from a keychain profile's name: no secret in the environment | first |
| Channels | `channel`, a feed each | first |
| A feed with sizes and hashes | JSON, sizes and SHA-256, signed | first |
| Staged rollout | `rollout`, in the signed feed | first |
| Differential updates | never at this size | never |
| Publishing to GitHub, S3, a plain server | `publish`: a GitHub draft, only on command; elsewhere it is four files to copy | first |
| Publishing by itself in CI | never: they are removing it too | never |
| Several architectures at once | arm64; universal once Intel has run | later |
| The effective configuration, listed | `marrow config` | first |
| Other systems from one machine | never: another system builds on its own runner | never |

Taken over: one command does everything; defaults that work; the feed written beside the files.
Left out: the many providers, overrides per platform, behaviour that depends on the environment,
and a configuration wide enough to need a debug mode.

## 12. Measured

The tasks example, release build, an Apple silicon Mac, 2026-12-27:

| | |
|---|---|
| `.app` on disk | 3.8 MB (the program 3.0 MB, 0.7 MB of it the updater; fonts and icon the rest) |
| zip, dmg | 1.9 MB, 2.0 MB |
| `release` | 17 s; 10 s again with nothing changed; 34 s with nothing in Blood's cache, before the updater |
| `./marrow --about` | 4 ms |
| Launch to its window, opened hidden | 837 ms the first time; 256 to 305 ms the next five |
| Memory with its window, idle | 33 MB footprint (peak 40 MB), 84 MB resident, 9 threads, no CPU |

Electron publishes one figure of its own: zipped apps are "usually around 80 to 100 Megabytes"
([Why Electron](https://www.electronjs.org/docs/latest/why-electron)). It publishes none for memory
or start time, so none is compared here.

## 13. Proved, and not

Proved on this branch, by running it:

- the example, and a fresh app made by `new` outside the repository with MarrowKit fetched from Git
  at a commit, each built to a `.app` from `ship.blood`: icon, version, build number, resources, a
  URL scheme and a document type in Info.plist, a hook, a helper and an entitlement, signed inside out;
- the ad hoc signature with the hardened runtime, `codesign --verify --strict --deep`; the zip,
  the dmg, the checksums, the feed;
- the image's window: Finder opened it at exactly the size written;
- the app opened hidden and never in front, its fonts found in the bundle, its file written to
  Application Support; its 112 tests passing in its own folder;
- a Blood app with nothing of the kit (`proof/bare.ts`, in the gate): one on Blood's `ui` alone, given `marrow` by the four
  steps of its README, built, packaged, signed ad hoc, and started from its bundle until its window stood on the screen;
  and the one `new --bare` makes;
- every field of `App`, read back with `plutil`, `codesign`, `iconutil` and the mounted image from a stand-in that sets them
  all, and each mistake told by its line (`proof/ship.ts`, in the gate);
- signing by name with a secure timestamp, from a keychain made for the test and never in the
  search list, with a self-signed stand-in identity: the app, the disk image and the feed;
- the updater, whole (`proof/update.ts`, in the gate): an app goes from 0.1.0 to 0.1.1 and back by itself, and every
  row of section 6's table; its apps are started by their program, so that Launch Services never hears
  of them, and `open -n -W`, which it uses otherwise, was tried by hand;
- a program with no window: refused by `doctor`, `build` and `release` before anything runs, and by its links after the build where
  the manifest cannot tell (`proof/ship.ts`);
- `./marrow` as another program sees it: its form, `--about` with no Blood on the Mac, exit codes, signals, the terminal;
- the notary's path against stand-ins for `xcrun` and `spctl`, and a refusal stopping the release;
- `publish` against a stand-in `gh`: the draft it asks for, and each exit code (`proof/ship.ts`);
- the workflow reads as YAML. Launch Services and the keychain search list were left as found.

Not proved: a real Developer ID, the real notary, Gatekeeper accepting the result; the workflow on
GitHub; a private kit fetched in Actions; x86_64 running; the updater with a Developer ID (macOS may ask the person whether the app may change
applications) and its start through Launch Services from end to end;
the icons' places by eye.

## 14. Steps

Each for one agent. **W** waits for desktop-only to land; **P** can run beside the others.

| # | Step | Owns | Tests | Done when |
|---|---|---|---|---|
| 1 done | Rename `mk` to `marrow` (package, namespace, script, variables, the `.mk` folder); move with `desktop/` to where it lands; READMEs, CONTRIBUTING's rule of layers, the gate's steps for `marrow` and `native`; lint silent | `marrow/`, `native/`, `all/`, the gate, READMEs | the gate | the gate is green with both packages in it |
| 2 done | The description hardened: a `min_macos` below the program's refused; patterns in resources; entitlements per helper and with values; a helper built from its `entry`; a DMG background; the icon's size checked | `marrow/app.blood`, `tool.blood`, `ds.blood` | a fixture app built and read back with `plutil` and `codesign` | each field of `App` has a test that reads the bundle |
| 3 P | `dev --watch`: restart on a saved source file, saying plainly that state is lost | `marrow/dev.blood` | a file touched | a save restarts within a second |
| 4 P | `native`: window state, opened-with (URL and file, at launch and running), panels, Keychain | `native/` | one each; a test keychain; a test bundle id unregistered afterwards | each "yes" of section 7 has a test |
| 5 done | The updater: package `update`; `withdrawn` and `notes` in the feed; `marrow rollback` | `update/`, `marrow/feed.blood` | a local file server that redirects to addresses that expire, a stand-in identity in a test keychain; a changed feed, a changed zip, another signer, an older build, a withdrawn build, a download cut and taken up after its address expired, a new build that never says it is well | an app goes from 0.1.0 to 0.1.1 and back by itself and refuses each bad case |
| 6 | Review of step 5 by an agent that has not read its notes, then by the owner | — | — | findings fixed or written here |
| 7 | The workflow run on GitHub; what the first run shows fixed; minutes measured | `marrow/workflow.blood` | the runs | an unsigned run green; a signed one green with the owner's secrets |
| 8 | None: `marrow cloud` is the universal `marrow`'s | — | — | — |
| 9 P | Intel: the x86_64 build run on GitHub's Intel runner; then `universal` | workflow, `tool.blood` | a run | a window opens on Intel, or why not is written here |
| 10 | The Mac App Store, when wanted | — | — | — |

Steps 3, 4 and 9 do not depend on each other. 7 needs the owner.

## 15. The owner's decisions, with defaults

| Decision | Default |
|---|---|
| The command's name | `marrow` |
| The description as Blood, not TOML | Blood |
| An updater of our own on Apple's verifiers, not Sparkle | our own, reviewed |
| Least macOS | 15.0, as Blood's `ui` has it |
| A hosted Mac runner or one's own Mac | hosted for signed releases; one's own for the rest |
| The Mac App Store | later |
| Intel | once it has run on GitHub's Intel runner |
| Publishing | a draft, on command; a person publishes it |

## 16. What only the owner can do

1. Join the Apple Developer Program; its Account Holder creates Developer ID certificates.
2. Create a **Developer ID Application** certificate. `security find-identity -v -p codesigning` shows its name.
3. Once: `xcrun notarytool store-credentials <name>`, with an App Store Connect team key (better) or an app-specific password.
4. `./marrow doctor --profile <name>`, then the command it ends with, `./marrow release --profile <name>`; then `spctl --assess --type execute -vv dist/<Name>.app` should say Notarized Developer ID.
5. For CI: export the certificate as a `.p12`, create a team key with the Developer role, and put the five secrets in the `release` environment of the app's repository; `KIT_TOKEN` as a repository secret.
6. Run it: `gh workflow run build.yml`, then `gh run watch`; signed: `gh workflow run build.yml -f sign=true -f publish=true`.

## 17. Linux

`systems: [.Mac, .Linux]` in `ship.blood` makes an app Linux's too; `[.Linux]` its alone. Left out, an app is a Mac's, as before.
Each system's release is made on itself, but that Linux can make the Mac's too (`--for macos`, [MAC-ON-LINUX.md](MAC-ON-LINUX.md)): `./marrow release` on Linux, for the processor it runs on. Nothing of GitHub's or of a cloud's
is needed.

```text
./marrow ci                              # on any machine: writes .github/install-linux.sh, with the workflow
sudo sh .github/install-linux.sh         # what a window is built with, on Debian and Ubuntu, 22.04 or newer
./marrow key                             # once in an app's life
./marrow release                         # dist/Notes-0.1.0-x64.AppImage, .deb, SHA256SUMS-linux-x64.txt, the feed and its .sig
```

**Two files.** An **AppImage**: one file that runs where it is put, on any distribution, with no right to install anything, and the one kind
that can take its own next version. A **.deb**: for Debian, Ubuntu and what is made of them the way a system knows, with
the menu, the icon and the documents, and removed by the system. It runs no script as it is installed, and never updates
itself: the system does that, with a newer .deb. Both hold the same tree, `usr/lib/<program>` with the program, its helpers, `resources/`
and `start`. No Flatpak, Snap or rpm: each is a store or a format of its own, and the AppImage opens on those systems.

**Where it opens.** glibc 2.34 or newer, by the feed's `min_os`, which is read from the programs themselves: Ubuntu 22.04, Debian 12,
Fedora 35, RHEL 9 and after. That is what the drawing library Blood uses asks for; an older system to build on would not lower it, and
a newer one raises it, so the workflow builds in a container of Ubuntu 22.04 whatever machine is under it. It draws with Vulkan: with a
graphics card's driver, or on the processor by Mesa's, 23 or later. Debian 12 without a graphics card has an older one, and a newer
in its backports.

**What `start` is for.** It runs before the program and says what the program cannot. No Vulkan driver, or one that would leave the window empty: a
dialog (zenity, kdialog or xmessage, whichever is there) and the terminal name the package to install. No display: one sentence. A Wayland desktop
that draws no title bars: the app opens as an X11 window, which has one.

**Who is trusted.** Linux has no notary, and nobody vouches for makers. So an app knows its maker by one Ed25519 key. `./marrow key` makes it from the system's
randomness, keeps the private half in `~/.config/marrow/<id>.pem`, readable by its owner alone, and writes the public half in `ship.blood`, from
where it goes into every copy. Three things are signed, each in words that say what it is, so that one never passes for another:

- the **AppImage**, by a seal in its last 512 bytes: the app's id, version, build and the SHA-256 of all before it;
- the **feed**, by `<feed>.sig`: the app's id and the feed's SHA-256. Its last line is the signature; the one before names the feed, for a host to
  pair the two by, and no app believes it;
- the feeds for each share, and the one of a rollback, in the same way.

The .deb is held by its checksum in the signed feed. An installed app proves its own file, the feed, the download, and that file again where it stands,
as on a Mac, and the old one before it goes back. Two have to agree each time: the system's OpenSSL and Blood's own Ed25519, which nobody has audited.
Without the key a release is made and says **NOT SIGNED**, has no `.sig`, and no app takes it. An app with a `base_url` is not released at all before it has a key.

What is weaker than on a Mac, and cannot be otherwise: nobody can revoke a key, as Apple can a certificate, and nobody has looked at the app. A key that leaks gives
whoever has it and the host every install; one that is lost ends updates for every copy there is. So it is kept twice, and not where the app is built:

**Building and signing are two steps.** `./marrow release --key -` builds and signs nothing. `./marrow sign` takes `dist`, on that machine or another, holds
each file to the feed made for it, and signs. It compiles `ship.blood` and nothing of the app. The workflow does it so: the job that builds has no key, and the job that has the key builds nothing.

**The workflow.** `linux` builds for x86_64 and arm64 beside each other, on GitHub's machines of each; `linux-signed` signs what each made. One that fails takes nothing
from the other, nor from the Mac's. A Linux app alone has no Mac job. The key is the secret `MARROW_LINUX_KEY` of the environment `release`.

**Proved** by `sh proof/linux.sh`, which needs Docker and is apart from `check.sh`, on arm64: a stand-in app released, sealed, installed, updated from a host on
127.0.0.1, taken back, and each forgery refused; then the tasks example's .deb and AppImage opened under a virtual display in clean Debian 12, Ubuntu 22.04 and 24.04, the AppImage in Fedora 43 too, each
window looked at. RHEL 9 follows from its glibc and was not opened. **Not proved**: a real graphics card or desktop, a real run on GitHub,
and a window on x86_64. There the example was built and packaged in an emulator, whose software drawing ends before the first frame; it was never opened on a machine of that kind.

**Known limits**

- An AppImage mounts itself, which needs `fusermount`: desktops have it, bare containers do not.
- A window takes its name for the desktop from its title as it opens. An app whose first title is not its `name` stands in the dock without its icon.
- A URL or a document the system opens the app with is handed over as an argument; Blood's `ui` gives no event for it.
- The AppImage makes no entry in the menu by itself; the .deb does.
