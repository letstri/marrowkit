# Changelog

## 0.1.0 (unreleased)

The first release. macOS on Apple silicon, and apps built and packaged for Linux; Blood 0.0.25.

- **Packages**: `rx`, `route`, `flow`, `edit`, `prim`, `probe`, `snap`, `native`, `update`, `marrow`, and the umbrella that brings them.
- **The kit**: the components at https://marrowkit.com/components, in a dark and a light theme.
- **Shipping**: `./marrow release` makes a signed, notarized app, its zip, its disk image and the feed it updates from;
  `./marrow ci` writes a GitHub workflow that does the same.
- **Linux**: `marrow` makes an AppImage and a .deb, signed with a key of the app's own (`marrow key`), and `update` takes an AppImage by it:
  [Shipping](docs/SHIPPING.md#linux). `prim.chord_on` names shortcuts as the system does.
- **macOS from Linux**: `marrow release --for macos` makes, signs, notarizes and packages the macOS app there, with parts made once on a Mac and
  nothing of Apple's: [how](docs/MAC-ON-LINUX.md).
- **Built here, signed elsewhere**: `marrow pack` leaves an app unsigned with a plan of its signing, and `marrow-seal` signs it on Linux where nothing of
  the project runs: [how](docs/SHIPPING.md#built-here-signed-elsewhere). `marrow tools` installs what a Debian or Ubuntu machine lacks.
- **Examples**: `tasks`, an app to start from, and `panes`, tabs and splits.

### If you fetched it before 31 December 2026: names

The sources were rewritten to be read: plain comments, short lines, the usual words. Nothing behaves or looks
different. These public names changed, each because the old one misled or was not the word people use.

| Package | Old | New | Why |
|---|---|---|---|
| `edit` | `Editor.wrap(mark)` | `Editor.toggle_wrap(mark)` | it also removes the marks when they are there |
| `edit` | `Editor.landed(delta)` | `Editor.sync_after(delta)`; `Editor.undo()` and `Editor.redo()` are new | says what it does; undo and redo no longer need the document's own call |
| `flow` | `Resource.now`, `.asked`, `.came` | `Resource.state`, `.asked_at`, `.settled_at` | `now` was a state beside parameters named `now` that are times |
| `flow` | `Resource.got(value, at)` | `Resource.resolve(value, at)` | the usual word |
| `flow` | `Resource.pending()`, `Resource.why()` | `Resource.is_pending()`, `Resource.error()` | a question reads as one; `why` did not say it is the failure |
| `flow` | `Jobs.done(name)` | `Jobs.poll(name)` | it reads output and may answer "not yet"; it does not say the job is done |
| `flow` | `Jobs.sh(…)`, `Jobs.since(name)` | `Jobs.start_sh(…)`, `Jobs.started_at(name)` | beside `start`; a time, not a duration |
| `flow` | `Kept.hold(name, text)`, field `was` | `Kept.remember(name, text)`, field `known` | it records what the file holds |
| `flow` | `Beats.strike`, `.at`, `.phase`, `.sweep`; `Beat.at`, `.life` | `Beats.start`, `.step_at`, `.revision`, `.prune`; `Beat.started_at`, `.duration` | `phase` was not a `flow.Phase`; the rest are the usual words |

### If you fetched it before 30 December 2026

- `./marrow ci` writes nothing for MarrowKit Cloud any more: delete `.github/give-files.sh`. The inputs `build` and `upload` are gone.

### If you fetched it before 29 December 2026

- What is dragged over a group splits it at the nearest edge once it is within a quarter of it (`Dock.rim`), and joins it in the
  middle half both ways; it was a tenth, with the sides thirds. A group with no strip of tabs has its title in its zones, where a
  drop on the title was a drop in the middle. A zone is left 6 points past its line (`Dock.cling`). `prim.zone_in` takes the rim last.

### If you fetched it before 28 December 2026

Take the new `kit/` and the packages together.

- `prim.spot_at` is gone, and `prim.select_input`, `Press` and `Selection` take no leaves: each text says its own place with
  `prim.leaf`, which the kit's `flow` does.
- `cut_bytes` is gone: `Selection.span` has the bytes. `Selection.stamp` is `span(group).stamp`. `MarkdownMsg.Copy` names its group.
- A layer's `root` has to be the node that holds all the layer draws.
