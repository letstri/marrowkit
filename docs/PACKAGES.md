# The packages

What each gives and stands on, how an app takes them, and what is known to be missing.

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
    toolchain: "0.0.28"
    deps: [
        Dep { name: "route", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "route" } }
        Dep { name: "flow", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "flow" }, caps: [.Fs] }
        Dep { name: "async", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "async" }, caps: [.Process, .Net, .Scheduler] }
        Dep { name: "form", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "form" } }
        Dep { name: "valid", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "valid" } }
        Dep { name: "keys", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "keys" }, allow_ffi: true, allow_callbacks: ["keys_named"] }
        Dep { name: "chrome", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "chrome" }, allow_ffi: true, allow_callbacks: ["chrome_changed"] }
        Dep { name: "prim", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "prim" } }
        Dep { name: "devtools", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "devtools" }, allow_ffi: true }
        Dep { name: "native", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "native" }, caps: [.Fs, .Process, .Env, .Net, .Clock, .Random], allow_ffi: true, allow_callbacks: ["native_told", "native_answered", "native_news", "native_hotkey", "native_win_hub", "native_win_frame", "native_win_drop"] }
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
| use the components | `marrow add <name>…`; how they are called: [kit/README.md](KIT.md) |
| take another package, or one alone | `blood pkg add`, whole: `marrow add <package>` adds nothing and prints it. By hand, put its folder in `path` and its name in `name`; `snap` needs `caps: [.Fs]`; keep `ui` for `keys`, `prim`, `probe` and `snap` |
| build and sign the app | `marrow init`, once: [marrow](MARROW.md#adding-it-to-an-app) |
| build it on GitHub | [docs/GITHUB.md](GITHUB.md) |
| have no window | leave out `keys`, `chrome`, `prim`, `ui` and `ui.app` |
| fetch from a clone | `url: "file:///path/to/marrowkit", rev: "<commit>"`, and `BLOOD_PKG_ALLOW_LOCAL=1` before each `blood` |

## The packages

| Package | What it gives | Depends on |
| --- | --- | --- |
| [route](../route) | typed routes, params, guards, history | `std` |
| [flow](../flow) | small kept files, stepped motion | `std` |
| [async](../async) | what an app loads: kept, asked again, answered on threads | `std` |
| [form](../form) | when each error of a form shows, and how its submit stands | `std` |
| [valid](../valid) | rules for values from outside: typed text, files, arguments, answers | `std` |
| [edit](../edit) | the model of a text editor | `ui.doc` |
| [keys](../keys) | shortcuts on every keyboard layout, a table of them, the person's own | `ui` |
| [chrome](../chrome) | the system round the kit's window: light or dark, live, and a Mac's title bar | `std` |
| [prim](../prim) | behaviour with no look: focus, layers, selection, scrolling, docking | `ui`, `edit`, `keys` |
| [probe](../probe) | tests of a view with no window | `ui`, `prim` |
| [snap](../snap) | a window's frame as static HTML | `ui`, `html`, `route` |
| [devtools](../devtools) | what a window shows, read while you work on the app | `ui`, `prim` |
| [native](../native) | menus, notifications, secrets, files and the rest an app has of the system | `std` |
| [update](../update) | an app that updates itself | `std` |
| [marrow](../marrow) | an app built, signed, notarized and packaged | `std`, `update`, `valid` |
| [kit](../kit), copied | the components, in two themes | `ui`, `motion`, `md`, `async`, `prim`, `edit`, `keys`, `chrome`, `devtools` |

A package names only what its row lists. `route`, `flow`, `async`, `form` and `valid` run on a server or in a terminal program as they are.

## Known limits

- **Young.** Blood changes quickly and MarrowKit changes with it: until both reach 1.0, any release may break an API. An app keeps the versions it pins until you update them; [CHANGELOG.md](../CHANGELOG.md) says what to edit.
- **What has been used for real.** One application runs on `flow`, `edit`, `prim`, part of the kit and one-entry `route.History`, and
  is released and updated with `marrow` and `update`. Route patterns, guards, `async`, `form`, `valid`, `keys`, `snap` and the
  kit's newer components have been used by tests and the examples only.
- **Looks are not tested.** Tests open no window: how a component looks on a screen is for your eye.
- **`keys`, `prim`, `probe`, `snap` and `devtools` read parts of `ui` that it does not promise.** An upgrade of Blood can break them; each package's document says
  what is read.
- **The kit's `run` owns the window's loop.** An app with a loop of its own connects `prim` by hand: a value, a call in `draw`, one
  after each frame, one in `update`. [How](PRIM.md).
- **Package names are short.** An app cannot also depend on another package called `route`, `flow`, `async`, `form`, `valid`, `edit`, `keys`, `chrome`, `prim`,
  `probe`, `snap`, `devtools`, `native`, `update` or `marrow`.
- **`snap`'s frame is a picture**: nothing on it presses. [What it cannot show](SNAP.md).
