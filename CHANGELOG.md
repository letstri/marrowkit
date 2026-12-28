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
- `prim`: focus, layers, selection, scrolling, field presses, groups that are one Tab stop with arrows in them, placement and the rest of
  the behaviours, with `Root` as their one owner; `Sprung` and `Glide` for what an app moves by
  hand. `Root.dock` is tabs and splits dragged about a window: `drags`, `seams`, and `Dock.on` for
  what a drop did; what a press changed there moves to its place (`Dock.shown`), and its model names
  no `ui`. Page Up, Page Down, Home, End and Space scroll, and a change of `screen` puts the keyboard on its
  `heading`.
- `probe`: a headless page for any `ui.App`, readers of a frame, the interaction model as
  one assertion, and a table of what every component does by hand and by keyboard (`parity`), which
  the kit is held to on a bench of its own.
- `snap`: a window's frame drawn to a file: `page`, `fragment`, `page_pair`, `site` and `audit`.
- `native`: where a program's files are, bare and in a bundle, and where it may write.
- `update`: a Blood app that updates itself from a feed its maker signed, and goes back when a build does not start.
- `marrow`: any Blood app, with the kit or without, built, signed, notarized and packaged from one description, `ship.blood`; `rollback`; and `./marrow`, whose
  form another program may count on.
- The kit: the components listed in its README, in two themes, moving by `motion.blood`'s springs. `markdown` draws
  GFM: it selects, copies, streams, and leaves links, images and fences of its own kind to the app.
- `prim.Column`: a long column of rows of any height, of which only those near what shows are built.
- The umbrella package, two example apps, and `check.sh` as the gate.
- The documentation at https://marrowkit.com, made from the source and its tests at each build. Every page
  is also Markdown, listed in `llms.txt`.

### If you used the repository before 28 December 2026

- The packages, the kit and the fonts stand at the root: a manifest's `path: "desktop/all"` is now `path: "all"`,
  and what you copy is `kit/` and `fonts/`. The umbrella brings `native`, `update` and `marrow` too, so a manifest grants them
  what the README's does.

### If you copied the kit before 29 December 2026

Take the new `kit/` and the packages together.

- Every group is one Tab stop and its arrows go about in it: radios, segments, tabs, tiles and the new
  `toggles`. `prim.group`, `prim.current` and `prim.picks` say it of your own; `prim.roving` is gone, `prim.rove` stays.
- `radio_id` is gone, and so is the `root.give(radio_id(…))` you called for it: the keyboard follows the pick.
- `segments(mut v, key, name, labels, at, w, t, { i => … })`: a pick of a label where there was a share of the
  track, and the theme before it. It is a group of radios with arrows; it no longer drags. `stop_at` is gone.
- Tabs you lay out yourself: `prim.group(mut v)` first inside the row (`tab_strip` does it), and
  `prim.picks(mut v, i, n, .Across, …)` after each `tab`. Delete closes a tab; its close button is the pointer's.
- `prim.over(mut v, root, layers, { turn => Msg.Focused { turn } })` takes the root and the turn's message, and
  belongs after every dialog, not only one that opens a panel.
- An app with no `prim.root` in its `draw` needs one now for Tab to take a group whole.
- Enter no longer turns a checkbox, a switch or a radio: it is the window's, or the dialog's. `dialog` takes it after
  its close, `dialog(mut v, key, title, w, close, .Some(Msg.Save), t)`, or `.None`. Cmd+. closes a dialog.
- A button takes its Enter before a `View.key` of the window, and a key held presses once. A `busy` button is a
  Tab stop still. For this the message of a control is `std.Clone`: derive it on your `Msg`.
- `prim.pressed_once`, `prim.turned_once` and `prim.pending` give a control of your own the same.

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