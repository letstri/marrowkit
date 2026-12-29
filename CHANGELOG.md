# Changelog

## 0.1.0 (unreleased)

The first release. macOS on Apple silicon, and apps built and packaged for Linux; Blood 0.0.26.

- **Packages**: `rx`, `route`, `flow`, `edit`, `prim`, `probe`, `snap`, `native`, `update`, `marrow`, each fetched by itself.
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

### If you fetched it before 30 December 2026

- Blood is 0.0.26: raise your app's `toolchain`, then `blood pkg update`. A package your code names has to be among
  its `deps`, so the one line of `marrowkit` with its `grants` gives way to a line for each package you use: [the README](README.md#in-an-app-that-exists)
  has them. `.Dark` and `.Light` name no package.
- A node's events go to its first `View.on_input` alone, whatever it replies. What listens to a node after another does it with
  `prim.hears`, in place of `prim.event_of` and `prim.pass_on`, which are gone. A copy of the kit needs the new one.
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
