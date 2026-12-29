# MarrowKit

A component kit for native desktop apps in [Blood](https://github.com/anomalyco/blood), and the behaviour under it: focus,
layers, selection, scrolling, tabs that dock, updates. You copy the kit into your app and own it; the rest are packages.

It is for macOS on Apple silicon, with Blood 0.0.25, the one system all of it is tested on; apps are built and packaged for
Linux too. This is 0.1.0, not yet tagged.
Documentation: https://marrowkit.com. An app made with it, whole and open: [Final](https://github.com/wannabespace/final).

## A new app

In a clone of this repository, with Blood on the PATH ([every step](https://marrowkit.com/install)):

```text
blood pkg fetch
examples/tasks/marrow new ~/code/notes --name Notes --id com.example.notes
cd ~/code/notes
blood run           # the window, from source
./marrow build      # dist/Notes.app, a zip and a disk image
```

It is a copy of [examples/tasks](examples/tasks), written to be read. [examples/panes](examples/panes) is tabs and splits.

## In an app that exists

`package.blood`:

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

Then `blood pkg lock`. The umbrella `marrowkit` brings all ten packages under their own names (`rx.Signal`). A grant is
Blood asking the app to approve what a package may touch; when one is missing, `blood pkg lock` prints the line to add.

| To | Do |
|---|---|
| use the components | copy `kit/` and `fonts/` and give them your namespace: [kit/README.md](kit/README.md) |
| take one package alone | put its folder in `path` and its name in `name`; `flow` needs `caps: [.Fs, .Process]`, `snap` `[.Fs]`; keep `ui` for `prim`, `probe` and `snap` |
| build and sign the app | [marrow](marrow/README.md#adding-it-to-an-app), one command |
| build it on GitHub | [docs/GITHUB.md](docs/GITHUB.md) |
| have no window | drop `ui` and `ui.app`, add `Grant { via: ["marrowkit", "ui"], allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }` |
| fetch from a clone | `url: "file:///path/to/marrowkit", rev: "<commit>"`, and `BLOOD_PKG_ALLOW_LOCAL=1` before each `blood` |

## The packages

| Package | What it gives | Depends on |
| --- | --- | --- |
| [rx](rx) | signals, memos and effects by revision | `std` |
| [route](route) | typed routes, params, guards, history | `std` |
| [flow](flow) | fetched values, child processes, small kept files, stepped motion | `std` |
| [edit](edit) | the model of a text editor | `ui.doc` |
| [prim](prim) | behaviour with no look: focus, layers, selection, scrolling, docking | `ui`, `edit` |
| [probe](probe) | tests of a view with no window | `ui`, `prim` |
| [snap](snap) | a window's frame as static HTML | `ui`, `html`, `route` |
| [native](native) | where a program's files are, bare and in a bundle | `std` |
| [update](update) | an app that updates itself | `std` |
| [marrow](marrow) | an app built, signed, notarized and packaged | `std`, `update` |
| [kit](kit), copied | the components, in two themes | `ui`, `motion`, `md`, `flow`, `prim`, `edit` |

A package names only what its row lists. `rx`, `route` and `flow` run on a server or in a terminal program as they are.

## Known limits

- **Young.** Any 0.x release of this or of Blood may break an API.
- **What has been used for real.** One application runs on `flow`, `edit`, `prim`, part of the kit, one-entry `route.History` and
  `rx.Stamp`, and is released and updated with `marrow` and `update`. Signals, memos, route patterns, guards, `snap` and the
  kit's newer components have been used by tests and the examples only.
- **Looks are not tested.** Tests open no window: how a component looks on a screen is for your eye.
- **`rx` runs nothing on a write.** You call your derive function after each update. [Why](rx/README.md).
- **`prim`, `probe` and `snap` read parts of `ui` that it does not promise.** An upgrade of Blood can break them; each README says
  what is read.
- **`prim` is connected by hand**: a value, a call in `draw`, one after each frame, one in `update`. [How](prim/README.md).
- **Package names are short.** An app cannot also depend on another package called `rx`, `route`, `flow`, `edit`, `prim`, `probe`,
  `snap`, `native`, `update` or `marrow`.
- **`snap`'s frame is a picture**: nothing on it presses. [What it cannot show](snap/README.md).

## Contributing

`sh check.sh` is the gate; [CONTRIBUTING.md](CONTRIBUTING.md) says how a change is made.

[MIT](LICENSE), with [what it carries of others](THIRD_PARTY_NOTICES.md).
