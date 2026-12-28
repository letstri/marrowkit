# Changelog

## 0.1.0 (unreleased)

The first release. macOS on Apple silicon, Blood 0.0.25.

- **Packages**: `rx`, `route`, `flow`, `edit`, `prim`, `probe`, `snap`, `native`, `update`, `marrow`, and the umbrella that brings them.
- **The kit**: the components at https://marrowkit.com/components, in a dark and a light theme.
- **Shipping**: `./marrow release` makes a signed, notarized app, its zip, its disk image and the feed it updates from;
  `./marrow ci` writes a GitHub workflow that does the same.
- **Examples**: `tasks`, an app to start from, and `panes`, tabs and splits.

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
