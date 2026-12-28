# Changelog

Every package carries the repository's version. Until 1.0 any release may change an API; what
changed is said here.

## 0.1.0 (unreleased)

The first release.

- `rx`: signals, memos and effects by revision, with `Stamp` for the revision of a memoised view.
- `route`: path patterns, search params, typed routes through the `Route` trait, guards with
  redirects, and a bounded history with `admit`, `hold` and `land` for data that loads.
- `flow`: `Resource` with `due` and the suspense phases, `Jobs`, `Kept`, `Beats`.
- `edit`: the editor's model.
- `prim`: focus, layers, selection, scrolling, field presses, roving, placement and the rest of
  the behaviours, with `Root` as their one owner; `Sprung` and `Glide` for what an app moves by
  hand. `Root.dock` is tabs and splits dragged about a window: `drags`, `seams`, and `Dock.on` for
  what a drop did; what a press changed there moves to its place (`Dock.shown`), and its model names
  no `ui`. Page Up, Page Down, Home, End and Space scroll, and a change of `screen` puts the keyboard on its
  `heading`.
- `probe`: a headless page for any `ui.App`, readers of a frame, and the interaction model as
  one assertion.
- `snap`: a window's frame drawn to a file: `page`, `fragment`, `page_pair`, `site` and `audit`.
- `native`: where a program's files are, bare and in a bundle, and where it may write.
- `update`: a Blood app that updates itself from a feed its maker signed, and goes back when a build does not start.
- `marrow`: any Blood app, with the kit or without, built, signed, notarized and packaged from one description, `ship.blood`; `rollback`; and `./marrow`, whose
  form another program may count on. `marrow add` gives it to an app that exists, and `marrow ci` writes its GitHub workflow,
  again when it is run again: `docs/GITHUB.md`.
- The kit: the components listed in its README, in two themes, moving by `motion.blood`'s springs. `markdown` draws
  GFM: it selects, copies, streams, and leaves links, images and fences of its own kind to the app.
- `prim.Column`: a long column of rows of any height, of which only those near what shows are built.
- `prim.Pointing` and `prim.row_under`: a list's one highlight, moved by the pointer as well as by the keys;
  `prim.LostPress`: a press whose release never came is told, so that hover does not stay with it.
- `Dock.single`: groups of one key, with no tabs, whose middle takes the key's place; `Tiles.swap` has two groups
  change places, there at once, as they would cross.
- The umbrella package, two example apps, and `check.sh` as the gate.
- The documentation at https://marrowkit.com, made from the source and its tests at each build. Every page
  is also Markdown, listed in `llms.txt`.

### If you had `marrow` before 28 December 2026

- `./marrow launcher`, then `./marrow ci`: the workflow of before ends with no sum, so it is shown as one you changed, and `--force` writes the new one.
  What it had to be patched for is in it: the keychain in the search list, `blood pkg fetch`, a feed for each share, the version from `workspace.blood`,
  `macos-26`, the symbols, and a job that gives the files to MarrowKit Cloud.
- `icon` takes an `.icns` or an `.iconset`, `lto` is new, and files a `BeforeBuild` hook makes are looked for after it.
- `doctor` asks no keychain unless `--profile`, `--identity` or `--keychain` is given; `marrow.doctor` takes the identity between the other two.

### If you used the repository before 28 December 2026

- The packages, the kit and the fonts stand at the root: a manifest's `path: "desktop/all"` is now `path: "all"`,
  and what you copy is `kit/` and `fonts/`. The umbrella brings `native`, `update` and `marrow` too, so a manifest grants them
  what the README's does.

### If you copied the kit before 28 December 2026

- `list_row` and its kin show no hover: the list's one highlight (`lit`) follows the pointer (`prim.row_under`). A row
  outside such a list, or in one with no highlight, says `loose: true`. `lit_surface` is the box of a row you draw.
- `title_edit` takes what a screen reader hears before it is pressed (`said`) after its title.
- A chip with no message is heard as a word, not as a control that is off.
- An icon button is as wide as its mark and padding; `notice_bar` is `NOTICE_BAR_H` tall, as a control, in `TEXT_SM`; what
  `land` moves is whole from its first frame; the gear is drawn on twelve by twelve; the dark `accent` is a little stronger.

### If you copied the kit before 27 December 2026

Take the new `kit/` and the packages together: its button, rows and panels need `prim.disabled`.

- `text_field` takes the field's name, said by a screen reader, after its key, and no longer
  `focused`: it reads that from the theme, which `Theme.rooted` gives it.
- `prim.root` takes a fourth argument, what sends a turn of the focus: `{ turn => Msg.Focused { turn } }`.
- `State` has `chosen`: a `button_in` with it is one of a few, held filled and heard as a radio button.
- `tab` and `tab_rename` take a key that is words, not an index. `dock`, `dock_over` and `dock_lines`
  draw tabs and splits whole; the seams' keyboard is given by `prim.seams`.
- `CHOICE_LABEL_MAX` is gone: a choice's label wraps whole, and its row is at least `H_CONTROL` tall.
- A checkbox is heard as a switch, and a switch's name no longer ends in "on" or "off".
- `dialog_id` is one level deeper, so an id written by hand no longer finds the dialog.
- `page`, `title`, `list` and `item` are new, in `page.blood`; a page scrolls by Page Up, Page Down, Home, End and Space.
- What you may have mended yourself: the mark of a checkbox and a radio stands in the middle, labels are
  not cut, and a control that is off stays in the accessibility tree.
- `snap` writes see-through inks as the window shows them, on `Options.paper`, and a page cropped to its
  content is no taller for what a clip hides.