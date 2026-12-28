# MarrowKit

A component kit for native desktop apps in [Blood](https://github.com/anomalyco/blood), and the
behaviour under it: focus and keys, layers, selection, scrolling, tabs and splits that dock, motion.
Beside them a reactive core, a router, async data and a test harness. You copy the kit into your app and own it;
the rest are packages. Each piece stands alone, has its tests beside it, and names nothing above it.

It is for macOS on Apple silicon today, the one system all of it is tested on; apps are built and packaged for Linux too. This is 0.1.0, not yet tagged: read
[Known limits](#known-limits) before you depend on it. The documentation, made from this
repository at each build, is at https://marrowkit.com.

## An example

Three of the packages with no window: screens as typed routes, a title derived from signals,
and data that says when it is due to be fetched again. To run it, make it `main.blood` in a new
folder, beside the `package.blood` under [Install](#install), then `blood pkg lock` and
`blood run`; it prints nothing and exits 0 only if every line of its last paragraph holds.
`check.sh` does the same.

```blood
namespace myapp

// A mail client's state with no window: its screens are typed routes, its title is derived from
// signals, and its inbox says when it is due to be fetched again. The same code runs in a test.

@derive(Copy, Eq, Show)
pub enum Screen { Inbox, Thread { id: u64 } }

impl route.Route for Screen {
    fn path(r: Screen) -> str {
        match r {
            .Inbox => "/",
            .Thread { id } => "/threads/$id",
        }
    }

    fn parse(at: route.Location) -> Option<Screen> {
        let thread = route.Pattern.new("/threads/:id")?
        if at.segments().is_empty() { return .Some(.Inbox) }
        .Some(.Thread { id: thread.matches(at.path)?.u64("id")? })
    }
}

// Sources in signals, derived values in memos, the reactor beside them: three places.
pub struct Src { at: rx.Signal<Screen>, unread: rx.Signal<u64> }
pub struct Derived { title: rx.Memo<str> }

pub fn derive(src: Src, mut d: Derived, mut r: rx.Reactor) {
    let _ = d.title.get(mut r) { mut r =>
        match src.at.get(mut r) {
            .Inbox => "Inbox (${src.unread.get(mut r)})",
            .Thread { id } => "Thread $id",
        }
    }
}

pub fn main() -> u8 {
    let r = rx.Reactor.new()
    let src = Src { at: r.signal(Screen.Inbox), unread: r.signal(3) }
    let d = Derived { title: r.memo("") }
    let nav = route.History.new(Screen.Inbox)
    let inbox = flow.Resource<u64> {}
    let titles: Vec<str> = []
    let asked: Vec<i64> = []
    // Each step is one event of an app: a link opened, an answer arriving, Back pressed.
    for now in 1..5i64 {
        if now == 2 { let _ = nav.open("/threads/7") }
        if now == 3 { inbox.got(5, now) }
        if now == 4 { let _ = nav.back() }
        // Ask for the inbox when it was never asked for, or its answer is 2 old.
        if inbox.due(now, 2, 2) {
            inbox.ask(now)
            asked.push(now)
        }
        if inbox.now is .Ready(n) { let _ = src.unread.set(mut r, n) }
        let _ = src.at.set(mut r, nav.now().to_owned())
        derive(src, mut d, mut r)
        titles.push(d.title.peek().to_owned())
    }
    // The title ran three times for four events: step 3 changed nothing the thread's title reads.
    let ok = titles == ["Inbox (3)", "Thread 7", "Thread 7", "Inbox (5)"] && d.title.runs() == 3 && asked == [1]
    if ok && route.round_trips(Screen.Thread { id: 7 }) && !nav.open("/threads/x") { 0 } else { 1 }
}
```

The same pieces with a window, the kit's components and tests are in
[examples/tasks](examples/tasks), a task list written to be read, and to start an app from.
[examples/panes](examples/panes) is a window of tabs and splits, dragged about from a list.

## Install

There is no registry: a Blood package is fetched from Git. One dependency, the umbrella, brings
all ten packages, each under its own name (`rx.Signal`, `route.History`, ...).

Until the first release there is no tag, so the manifest names the branch `main`; `package.lock` holds
the commit you got. To work from a clone on your own disk, write
`source: .Git { url: "file:///path/to/marrowkit", rev: "<commit>", path: "all" }` and put
`BLOOD_PKG_ALLOW_LOCAL=1` before each `blood` command: Blood fetches from a local path only when told to.

```blood
Package {
    name: "myapp"
    entry: "myapp.main"
    toolchain: "0.0.25"
    deps: [
        Dep { name: "marrowkit", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "all" }, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.app", source: .Blood, allow_ffi: true }
    ]
    grants: [
        Grant { via: ["marrowkit", "flow"], caps: [.Fs, .Process] }
        Grant { via: ["marrowkit", "snap"], caps: [.Fs] }
        Grant { via: ["marrowkit", "native"], caps: [.Process, .Env] }
        Grant { via: ["marrowkit", "update"], caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Grant { via: ["marrowkit", "marrow"], caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
    ]
}
```

Put that in `package.blood` in a new folder, then `blood pkg lock`, which needs the network the
first time: it fetches this repository and Blood's own packages into Blood's cache. `blood build`
leaves the program in the folder, under the package's name: put `/myapp` and `.blood/` in your
`.gitignore`.

`entry` is the `main` you write in `main.blood`, in `namespace myapp`:
[kit/README.md](kit/README.md) has one that opens a window, to paste, and the example above is
one with none. The `caps` of the first line and the five grants are Blood's rule, not a choice of this toolkit: a package that
reaches the file system or starts processes through another package must be approved by the app
that fetches it. `flow` reads and writes small files (`Kept`) and runs child processes
(`Jobs`); `snap` writes pages (`site`); `native` asks where the program is; `update` fetches and
puts in place a new build of the app; `marrow` builds, signs and
packages the app, and only a program that calls one of these two runs any of it. If a grant is missing, `blood pkg lock` prints the
line to add. `ui` is a direct dependency because an app with a window needs it anyway; a
package with no window of its own drops the `ui` and `ui.app` lines and adds
`Grant { via: ["marrowkit", "ui"], allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }`.
`check.sh` runs the example above from this manifest and then builds the kit's four steps on it,
against a local repository.

One package alone is its folder: `Dep { name: "rx", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "rx" } }`,
in a `package.blood` that pins `toolchain` too. Add `caps: [.Fs, .Process]` to `flow`'s line and `caps: [.Fs]` to `snap`'s; `marrow`'s are in
[its README](marrow/README.md#adding-it-to-an-app), with the one command that writes them; builds and releases on GitHub are
[a page](docs/GITHUB.md). Keep the `ui`
line for `prim`, `probe` and `snap`.

The kit is not a package. Copy [kit/](kit) from a clone of this repository into your app, give its
files your namespace, and own them; [kit/README.md](kit/README.md) has the four steps.

## The packages

| Package | What it gives | Depends on |
| --- | --- | --- |
| [rx](rx) | signals, memos and effects by revision; stamps for memoised views | `std` |
| [route](route) | typed routes, path and search params, guards, history | `std` |
| [flow](flow) | a value fetched from elsewhere and when to ask again, the phases of a suspense boundary, child processes off the frame loop, small kept files, stepped motion | `std` |
| [edit](edit) | the model of a text editor: text, caret, selection, history | `ui.doc` |
| [prim](prim) | behaviour with no look: focus and its ring, focus given back, layers that close on Escape and on a press outside, text selection, the caret, the pointer's shape, scrolling, roving arrows, placement | `ui`, `edit` |
| [probe](probe) | tests of a view with no window: find by role and name, click, type, Tab, let time pass; one call that holds a view to the interaction model people expect | `ui`, `prim` |
| [snap](snap) | a window's frame drawn to a file, as static HTML, for documentation and tests | `ui`, `html`, `route` |
| [native](native) | where a program's own files are, bare and in a bundle, and where it may write | `std` |
| [update](update) | a Blood app that updates itself: a signed feed, a download gone on with, the proof of who made it, the swap and the way back | `std` |
| [marrow](marrow) | any Blood app, with the kit or without, built, signed, notarized and packaged from one description: a bundle, a zip, a disk image, a feed | `std`, `update` |
| [kit](kit), copied | buttons, fields, checkboxes, switches, radio groups, textareas, sliders, sidebars, accordions, cards, avatars, breadcrumbs, calendars, date pickers, tables, menus, context menus, a command menu, comboboxes, selects, dialogs, tooltips, toasts, rows, tabs, alerts, badges, Markdown and more, in two themes | `ui`, `motion`, `md`, `flow`, `prim`, `edit` |

A package names only what its row lists. `rx`, `route` and `flow` need no window and run on a
server or in a terminal program as they are.

Each folder has a README: how it is used, the rules worth knowing and what is left out. Every
`blood` block in them is compiled by `check.sh`; `prim`'s program is the kit's.

## Known limits

- **Blood is young and so is this.** It is pinned to Blood 0.0.25 and tested on macOS on Apple
  silicon only. Any 0.x release of either may break an API. `rx`, `route`, `probe`, `snap`, `native`, `update`, `marrow` and
  `prim.Root` are new in this release; `flow`, `edit`, the rest of `prim` and part of the kit
  were taken out of one application. That application runs on `flow`, `edit`, `prim`, the older
  part of the kit, `route.History` one entry deep and `rx.Stamp`. The rest (signals and memos,
  paths and guards, `snap`, the root's tooltips and toasts, the kit's newer components) has been
  used by its tests and the examples only.
- **Nothing runs on a write.** A stored closure cannot capture in Blood, so `rx` cannot keep
  subscribers. A memo or an effect runs when you call it, if something it read has changed;
  an app calls its derive function once after each update. [rx/README.md](rx/README.md).
- **A frame from `snap` is a picture.** It holds boxes and real text and answers nothing.
  [snap/README.md](snap/README.md) lists what it cannot show, each with a test.
- **The app connects `prim` in three places**, because `ui` has no hook after layout: a value in
  its state, one call in `draw`, one call after each frame. An app that cannot tell a press's
  click count loses two behaviours (a press on nothing does not clear a selection; a double
  click in a field does not select a word). [prim/README.md](prim/README.md).
- **`prim`, `probe` and `snap` read parts of `ui` that it does not promise** (a frame's paint
  buffers, a node's marks), each in one file (`prim/inside.blood`, `probe/read.blood`,
  `snap/page.blood`). An upgrade of Blood can break them; their tests are where that shows, and
  each README's Limits says what is read.
- **Package names are short and shared.** Blood requires a fetched package's namespace to be its
  name, so the packages are called `rx`, `route`, `flow`, `edit`, `prim`, `probe`, `snap`,
  `native`, `update` and `marrow`, not `marrowkit.rx`. An app cannot also depend on another package of one of those names.
- **Installing takes grants written by hand** (above).
- **The kit is one look**: a pixel style in a dark and a light theme, set in Geist. Changing it
  is editing `kit/theme.blood` in your copy. The newer components (checkbox,
  switch, radio group, menu, select, dialog, tooltip, toast, progress, badge, and all that came after them, from the
  slider and the sidebar to the table, the date picker and the command menu) and the examples'
  windows are held by tests that open no window: how they look on a screen is for your eye.
- **One version for all.** Every package carries the repository's version and is released with
  its tag.

## Checking it

```text
sh check.sh
```

locks, checks, tests and lints the packages standing alone; compiles every `blood` block of
every README and runs the ones that are programs; builds a consumer from the manifest above against a
Git repository made of this tree and runs the first example in it; checks and tests the examples, has
them write their pages, and starts an app from each as its README says; makes the tasks example an application,
signed ad hoc, and reads it back; and builds and tests the documentation in
`site/`. It needs the Blood that `workspace.blood` pins (`sh install.sh` brings the newest, `--version` one you name),
`git`, a POSIX shell and, for `site/`, Node with `pnpm install` run once there. The first run fetches Blood's
packages. [CONTRIBUTING.md](CONTRIBUTING.md) says how a change is made.

## Licence

MIT: [LICENSE](LICENSE). What it carries of others is in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).