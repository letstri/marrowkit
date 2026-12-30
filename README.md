# MarrowKit

A component kit for native desktop apps in [Blood](https://github.com/anomalyco/blood), and the behaviour under it: focus,
layers, selection, scrolling, tabs that dock, updates. You copy the kit into your app and own it; the rest are packages.

It is for macOS on Apple silicon, with Blood 0.0.26, the one system all of it is tested on; apps are built and packaged for
Linux too. This is 0.1.0, not yet tagged.
Documentation: https://marrowkit.com. An app made with it, whole and open: [Final](https://github.com/wannabespace/final).

## A new app

With Blood and [marrow installed](https://marrowkit.com/install):

```text
marrow new notes
cd notes
blood run             # the window, from source
marrow add table      # one more component, with what it needs
marrow build          # dist/Notes.app, a zip and a disk image
```

It is a copy of [examples/tasks](examples/tasks), written to be read; `--bare` gives one window on Blood's `ui`. [examples/panes](examples/panes) is tabs and splits. [examples/everything](examples/everything) is every component and every call of `native` on one screen, a numbered section each: `blood run everything.main`.

## In an app that exists

In its folder, with nothing to set up first:

```text
marrow add button dialog    # any Blood app with a window
marrow init                 # to build and release it too
```

What that comes to in `package.blood`, for who writes it by hand:

```blood
Package {
    name: "myapp"
    entry: "myapp.main"
    toolchain: "0.0.26"
    deps: [
        Dep { name: "route", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "route" } }
        Dep { name: "flow", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "flow" }, caps: [.Fs, .Process] }
        Dep { name: "form", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "form" } }
        Dep { name: "valid", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "valid" } }
        Dep { name: "prim", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "prim" } }
        Dep { name: "native", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "native" }, caps: [.Fs, .Process, .Env, .Net, .Clock], allow_ffi: true, allow_callbacks: ["native_told", "native_answered", "native_news", "native_hotkey"] }
        Dep { name: "update", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "update" }, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Dep { name: "marrow", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "marrow" }, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.app", source: .Blood, allow_ffi: true }
    ]
    test_deps: [Dep { name: "probe", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "probe" } }]
}
```

Then `blood pkg lock`. Blood lets a program name only what its `deps` list, so each package your code names has its line, and the rest can
go. `caps` is what the app lets a package touch.

| To | Do |
|---|---|
| use the components | `marrow add <name>…`; how they are called: [kit/README.md](kit/README.md) |
| take another package, or one alone | put its folder in `path` and its name in `name`; `snap` needs `caps: [.Fs]`; keep `ui` for `prim`, `probe` and `snap` |
| build and sign the app | `marrow init`, once: [marrow](marrow/README.md#adding-it-to-an-app) |
| build it on GitHub | [docs/GITHUB.md](docs/GITHUB.md) |
| have no window | leave out `prim`, `ui` and `ui.app` |
| fetch from a clone | `url: "file:///path/to/marrowkit", rev: "<commit>"`, and `BLOOD_PKG_ALLOW_LOCAL=1` before each `blood` |

## The packages

| Package | What it gives | Depends on |
| --- | --- | --- |
| [route](route) | typed routes, params, guards, history | `std` |
| [flow](flow) | fetched values, child processes, small kept files, stepped motion | `std` |
| [form](form) | when each error of a form shows, and how its submit stands | `std` |
| [valid](valid) | rules for values from outside: typed text, files, arguments, answers | `std` |
| [edit](edit) | the model of a text editor | `ui.doc` |
| [prim](prim) | behaviour with no look: focus, layers, selection, scrolling, docking | `ui`, `edit` |
| [probe](probe) | tests of a view with no window | `ui`, `prim` |
| [snap](snap) | a window's frame as static HTML | `ui`, `html`, `route` |
| [native](native) | menus, notifications, secrets, files and the rest an app has of the system | `std` |
| [update](update) | an app that updates itself | `std` |
| [marrow](marrow) | an app built, signed, notarized and packaged | `std`, `update`, `valid` |
| [kit](kit), copied | the components, in two themes | `ui`, `motion`, `md`, `flow`, `prim`, `edit` |

A package names only what its row lists. `route`, `flow`, `form` and `valid` run on a server or in a terminal program as they are.

## Known limits

- **Young.** Blood changes quickly and MarrowKit changes with it: until both reach 1.0, any release may break an API. An app keeps the versions it pins until you update them; [CHANGELOG.md](CHANGELOG.md) says what to edit.
- **What has been used for real.** One application runs on `flow`, `edit`, `prim`, part of the kit and one-entry `route.History`, and
  is released and updated with `marrow` and `update`. Route patterns, guards, `form`, `valid`, `snap` and the
  kit's newer components have been used by tests and the examples only.
- **Looks are not tested.** Tests open no window: how a component looks on a screen is for your eye.
- **`prim`, `probe` and `snap` read parts of `ui` that it does not promise.** An upgrade of Blood can break them; each README says
  what is read.
- **The kit's `run` owns the window's loop.** An app with a loop of its own connects `prim` by hand: a value, a call in `draw`, one
  after each frame, one in `update`. [How](prim/README.md).
- **Package names are short.** An app cannot also depend on another package called `route`, `flow`, `form`, `valid`, `edit`, `prim`, `probe`,
  `snap`, `native`, `update` or `marrow`.
- **`snap`'s frame is a picture**: nothing on it presses. [What it cannot show](snap/README.md).

## Contributing

`sh check.sh` is the gate; [CONTRIBUTING.md](CONTRIBUTING.md) says how a change is made.

[MIT](LICENSE), with [what it carries of others](THIRD_PARTY_NOTICES.md).
