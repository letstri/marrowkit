# Changelog

## 0.1.0 (unreleased)

The first release. macOS on Apple silicon, Blood 0.0.25.

- **Packages**: `rx`, `route`, `flow`, `edit`, `prim`, `probe`, `snap`, `native`, `update`, `marrow`, and the umbrella that brings them.
- **The kit**: the components at https://marrowkit.com/components, in a dark and a light theme.
- **Shipping**: `./marrow release` makes a signed, notarized app, its zip, its disk image and the feed it updates from;
  `./marrow ci` writes a GitHub workflow that does the same.
- **Examples**: `tasks`, an app to start from, and `panes`, tabs and splits.

### If you fetched it before 28 December 2026

Take the new `kit/` and the packages together.

- `prim.spot_at` is gone, and `prim.select_input`, `Press` and `Selection` take no leaves: each text says its own place with
  `prim.leaf`, which the kit's `flow` does.
- `cut_bytes` is gone: `Selection.span` has the bytes. `Selection.stamp` is `span(group).stamp`. `MarkdownMsg.Copy` names its group.
- A layer's `root` has to be the node that holds all the layer draws.
