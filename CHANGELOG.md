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
- `prim`: focus, layers, popups and menus that say why they close, selection, scrolling, field presses, groups that are one Tab stop with arrows in them, placement and the rest of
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
- `marrow new` and `marrow add` fetch from the address of the clone they run in, when nothing there waits to be pushed; `--kit` names another.
- `marrow`: any Blood app, with the kit or without, built, signed, notarized and packaged from one description, `ship.blood`; `rollback`; and `./marrow`, whose
  form another program may count on. `marrow add` gives it to an app that exists, and `marrow ci` writes its GitHub workflow,
  again when it is run again: `docs/GITHUB.md`.
- The kit: the components listed in its README, in two themes, moving by `motion.blood`'s springs. `markdown` draws
  GFM: it selects, copies, streams, and leaves links, images and fences of its own kind to the app.
- `command`, `command_dialog` and `combobox` in the kit, over `prim.Finder`: found by letters in order or by words,
  with what answered lit.
- `segments` is picked by the arrows, Home and End, and runs from right to left; `audio_bar`'s scrubber is a `prim.Slider`,
  with its keys and its steps, and takes `at` and `steps` in seconds in place of a share.
- `sidebar` and `sidebar_list` in the kit over `prim.Sidebar`: sections that fold, an edge that is a `prim.Divider`, over
  the page in a narrow window. Its list is one Tab stop, and Backspace or Delete does what a row's own button does. `Root.reveal_at` brings a row of a long list into sight before it is drawn.
- `slider` in the kit over `prim.Slider`: a value or a range along a line, by the `prim.Steps` a number field goes by, with marks. `prim.rings`
  is the part of a control its ring goes round.
- `accordion` and `collapsible`, `card`, `avatar` and `avatar_group`, and `breadcrumb`, which gives way in its middle
  (`prim.crumbs_hidden`), in the kit.
- A button, a chip and a notice say that they are expanded while what they opened is up. `file_still` and `play_mark` take a `PlayMark`: none, in the middle, or small in the corner.
- `table` in the kit over `prim.Table`: rows in columns, sorted (`prim.rows_by`), picked one or many by the keys and the
  pointer, opened, and only those in sight built.
- `calendar` and `date_picker` in the kit over `prim.Calendar` and `prim.DatePicker`: a day or a range, bounds and days
  off, a date typed as people write it (`prim.DateWords`). There is no drawer: the sidebar goes over a narrow page.
- `textarea` in the kit over `prim.Lines`: a text of several lines that grows with it, then scrolls.
- `context_menu` in the kit over `prim.context` and `prim.Menu`: a menu at the pointer, by a secondary press, Control-click,
  Control-Return or Shift-F10. A node may listen more than once: `prim.event_of` and `pass_on` give its next listener
  what the one before let pass. `probe.Page.press_with` is a press of any button, and
  `give_with` one event of it.
- `prim.Selection.along`: groups of text that read on from one to the next select as one, through rows that are not built and
  on after the row it began in has left the window; `groups`, `span` and `Markdown.taken` give their text for Copy.
- `prim.Column`: a long column of rows of any height, of which only those near what shows are built.
- `prim.Pointing` and `prim.row_under`: a list's one highlight, moved by the pointer as well as by the keys;
  `prim.LostPress`: a press whose release never came is told, so that hover does not stay with it.
- `Dock.single`: groups of one key, with no tabs, whose middle takes the key's place; `Tiles.swap` has two groups
  change places, there at once, as they would cross.
- `page_column`, `sidebar_main`: where a page's and a sidebar's own controls are drawn, for what opens from them. The tasks
  example has its lists at the side, a command menu, a menu on each task and the day it is due, in one file, `panels.blood`.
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

### If you copied the kit before 29 December 2026

Take the new `kit/` and the packages together.

- Every group is one Tab stop and its arrows go about in it: radios, segments, tabs, tiles and the new
  `toggles`. `prim.group`, `prim.current` and `prim.picks` say it of your own; `prim.roving` is gone, `prim.rove` stays.
- `radio_id` is gone, and so is the `root.give(radio_id(…))` you called for it: the keyboard follows the pick.
- `segments(mut v, key, name, labels, at, w, t, { i => … })`: a pick of a label where there was a share of the
  track, and the theme before it. It is a group of radios with arrows; it no longer drags. `stop_at` is gone.
- Tabs you lay out yourself: `prim.group(mut v)` first inside the row (`tab_strip` does it), and
  `prim.picks(mut v, i, n, .Across, …)` after each `tab`. Delete closes a tab; its close button is the pointer's.
- `prim.over(mut v, root, layers, wrap)` takes the root and its message, and
  belongs after every dialog, not only one that opens a panel.
- An app with no `prim.root` in its `draw` needs one now for Tab to take a group whole.
- Enter no longer turns a checkbox, a switch or a radio: it is the window's, or the dialog's. `dialog` takes it as
  `.Some(Msg.Save)`, or `.None`. Cmd+. closes a dialog.
- A button takes its Enter before a `View.key` of the window, and a key held presses once. A `busy` button is a
  Tab stop still. For this the message of a control is `std.Clone`: derive it on your `Msg`.
- `prim.pressed_once`, `prim.turned_once` and `prim.pending` give a control of your own the same.
- The root has one message. `Msg.Focused { turn }` is `Msg.Root { e: prim.RootMsg }`: `prim.root` and `prim.over` take
  `{ move e => Msg.Root { e } }`, `a.root.took(turn, mut c)` is `a.root.on(move e, mut c)`, and after a frame
  `if out.told() is .Some(turn) { … }` is `for m in out.sends(layers(a), { move e => Msg.Root { e } }) { … }`, which also
  brings what closes a layer. `toasts(mut v, key, a.root, t, { move e => Msg.Root { e } })` needs no message of its own.
- What opens over the window is a `prim.Popup`, which says why it opened and closed. `Layer.close` is `esc` and `out`,
  with `left` and `away` for one the keyboard or the window leaves; `p.layer(.Menu, …)` fills them all, and
  `prim.layers([…])` lists those open. `dialog(mut v, key, title, w, p, enter, t, { e => … }) { … }` and
  `confirm(mut v, key, c, p, t, { e => … })` take the popup and draw nothing while it is closed.
- A press outside closes a menu or a popover as it goes down. Tab closes a menu, and goes on from what it opened from; so does
  another app in front.
- A menu is a `prim.Menu` in place of `ui.kit.MenuState`, its rows `prim.Entry` in place of `ui.kit.MenuEntry`, with one
  message: `Msg.Open`, `Close`, `Step` and `Take` are `Msg.Size { e: prim.MenuMsg }`, answered by
  `if a.size.on(move e, rows, mut a.root) is prim.MenuDid.Took { at, .. } { a.chosen = at }`.
  `select(mut v, key, name, a.size, rows, chosen, placeholder, w, t, { move e => … })` is the control and
  `select_menu(mut v, key, a.size, rows, chosen, vp, a.root, t, { move e => … })` its list; a button's menu is
  `menu_button` and `menu`. `menu_layer(a.size, root, key, { move e => … })` is their layer. `menu_opened`,
  `menu_opened_at` and `menu_lit` are gone: a menu opens lit as what opened it says, and scrolls by itself.
- A menu's rows may turn on (`Check`, `Radio`) or open a menu beside them (`Submenu`). A press opens it as it goes down and
  may be let go on a row; opened by the pointer it has nothing lit, and the pointer lights rows. More letters go on from the
  first, Page Up and Page Down go to its ends, and the arrows stop there in place of going round. A closed select takes
  letters, and opens by the arrows.
- The loop passes on what there is to say: `for s in out.said { let _ = lw.sh.a11y_announce(s.text, !s.loud) }` beside
  `set_cursor`. Without it a toast is silent, since it is no live region any more. `Root.say(text)` says words of your own, and
  `Root.say_later(text)` once typing rests: `command` and `combobox` say how many they found by it, and a calendar its month.
- A tooltip comes after 600 ms under the pointer (it was 450), at once for the keyboard, and with no wait within 400 ms of
  another. Escape puts it away and closes nothing else, and so does another app in front.
- Three toasts show and the rest wait their turn. None goes while the pointer is over them, the keyboard is in one or the
  window is behind; Escape takes down the one the keyboard is in. `Root.toasts` is `prim.Toasts` in place of
  `ui.kit.ToastQueue`: `.items`, and `.shown()` for those on screen. A toast you draw yourself says `prim.toasted(mut v, id)`.
- A `busy` button says "Loading" after a second (`Root.pending_words`).
- A popup's layer takes no home: `p.layer(.Popover, panel, control, { e => … })`. The keyboard goes to what in it is marked
  `prim.first(mut v)`, else to its first control. `confirm_home` is gone.
- `popover` is new, also opened by the pointer resting on its control when its layer is a `.Peek`. `dialog_beside` is a dialog the page
  goes on working under. `Popup.busy` keeps a dialog open while its work goes on, `confirm` showing that on its buttons, and
  `State.dimmed` is a button that does nothing for now and keeps the keyboard.
- `State.open` is heard as expanded. `State.on` is for a button that stays on or off.
- New: `number_field` (`prim.Number`), `divider` (`prim.Divider`) and `meter`; `prim.Steps` and `prim.step_key` for a
  value of your own.
- New: `listbox` and `tree` (`prim.Listing`), of one row chosen, several or checks; `toolbar` and `rule_up`, and `prim.steps_out`
  for a field in one; `tabbed`, tabs over the panel each shows. `Row` has `indent` and `state`.
- Right to left (`direction: .RightToLeft` on the window's root) Left and Right change places in groups, trees, menus and dividers, and a menu opens
  the other way. `Side.After` and `Before`, `Along.Start` and `End` go by reading direction: `prim.place_at` takes `v.rtl()` last. A box
  of yours that stands at a place in window points has the style `prim.placed()`.
- A spinner and a skeleton under Reduce Motion are no frames drawn from the clock.
- `virtual_list` takes the rows it always builds before the theme: `[]`, or `listing.keeps(items)` where the keyboard goes about in it.
- `prim.scroller` takes `{ m => … }` with a `prim.ScrollMsg`, handed to `scrolled.on(m)` where `scrolled.drag(kind, dy)` was;
  `RootMsg.Thumb` is `RootMsg.Scroll { list, m }`. A press on its track pages, and Escape puts a drag of its thumb back.

- What a slider goes by is `prim.Steps` in place of `prim.Scale` (the least a range keeps between its ends is `Slider.gap`), `prim.PERCENT` is
  0 to 100, and its message is `SliderMsg.Step { i, to: StepTo }`. Option with an arrow is a plain step unless `small` says one.
- A sidebar's width is a `prim.Divider`: `prim.Sidebar.of(240.0, room)` makes one, `w()` and `open()` read what an app keeps, and
  `SidebarMsg.Edge` stands in place of `Drag` and `Resize`. Home and End take it to its ends, and Enter brings it back where it hid it.
  `sidebar_layer` takes no home: the keyboard comes to the row shown, or to what you mark `prim.first`.
- The keyboard follows a pick made in its group, not a chosen row that only comes into sight as its section unfolds. Letters typed
  in a menu or a list find "Évora" by "e".

- The image viewer's bar is one Tab stop with the arrows in it, and its paper is none (`prim.paper`). While the keyboard is on
  the bar Left and Right go along it, so step to another picture by them only from the paper.
- A popover opened from one of a group (a button of a toolbar) is left by Tab past the whole group, and Shift-Tab goes back to
  that button; a group no longer needs taking apart while one is open.

- `prim.within` goes by what is in a layer, not by the box it is drawn in: a modal layer over the whole window
  takes the keyboard from a field under it, so a layer's `root` has to hold what the layer draws. A toast has the keyboard by the same rule.
- What a click opens is the pointer's however quick the click was: its home is not ringed, and Escape gives the
  keyboard to the window's home. Give `FrameIn.press`: a modal layer drawn over what was pressed leaves no other trace of it.
- A layer a key opens gives the keyboard back to the field it was in, though a press put the caret there.
- A control the keyboard came to by a press looks as it does at rest: it was filled as if held down, with no ring.
- Tab goes about in a modal layer that is not on `ui`'s overlay, and never in the window under it.
- `prim.select_input(mut v, sel, group, owner, tag, { p => … })` takes no leaves, nor does `Press`, and `Selection` keeps none: each text
  says its own place (`prim.leaf`), which the kit's `flow` does from the `Cut` it is given. A text you lay out line by line
  yourself, each line keyed by its place, calls `prim.leaf` after its column. `MarkdownMsg.Copy` names its group; `cut_bytes`
  is gone, and `Selection.span` has the bytes. What you kept for a row by `Selection.stamp` goes by `span(group).stamp`.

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