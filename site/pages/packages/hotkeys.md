---
title: Hotkeys
code: hotkeys
line: For what your app does from the keyboard, on whatever keyboard the person has.
section: Libraries
order: 24
---

[Components](/components) bring this library. An app says which keys do what; this makes them work, writes them as the system does, and lets the person change them.

{{add hotkeys}}

## One key

```blood file=examples/small/shortcuts.blood region=one
```

`cmd` is Command on a Mac and Ctrl on Linux and Windows. For one or two keys this is all you need, and [the path](/start/keyboard) does it.

## A table

With more of them, or once a menu and a button name them too, write them down once. A table is a function of your state:

```blood file=examples/small/shortcuts.blood region=table
```

`Inbox` has two keys: G, and then I within a second. Bind the table where the window begins to draw:

```blood file=examples/small/shortcuts.blood region=bind
```

And hand over what the keys say:

```blood file=examples/small/shortcuts.blood region=update
```

A field that is typed in keeps its letters: G is a letter there, and Command-K still searches.

## Say that the key is there

```blood file=examples/small/shortcuts.blood region=hint
```

`hotkeys.label` writes any keys the same way: `⇧⌘K` on a Mac, `Ctrl+Shift+K` on Linux and Windows. A menu's row, a list's row and a command of [the palette](/components/command) take the keys themselves, as `shortcut: a.keys.of(action)`, and write them so.

## Let the person change them

[`shortcut_field`](/components/shortcut) is a button with an action's keys, that takes others once it is pressed. It refuses keys that the system or another action has, and says so. Keep what was changed in a file:

```blood file=examples/small/shortcuts.blood region=file
```

Section 61 of [examples/everything](https://github.com/wannabespace/marrowkit/tree/main/examples/everything) does all of this.

## A test of your table

```blood file=examples/small/shortcuts.blood region=clashes
```

## Every keyboard

On a Ukrainian keyboard the key of K types л. Blood's window hands an app that letter, and Command-K does nothing. With the kit's `run` you have nothing to do about it: Command-K is the key that the Mac's own menus call Command-K, on every layout, also when the person switches it while the app is open. That holds for every key your app binds, with `hotkeys` or with `v.key`.

With a loop of your own, keep a `hotkeys.Layout`, let `main` provide `hotkeys.Keyboard`, and write one line in the loop, before the first key: `if layout.follow() { runner.invalidate(window) }`.

A letter alone, as J, is heard from the key of J on such a keyboard too. In a loop of your own that takes `hotkeys.latin(mut v, layout)` as the last thing drawn.

## Beside `native`

The menu bar and a shortcut from anywhere belong to [the system](/system), and take keys as text. `hotkeys.text(a.keys.of(action))` is that text: `shift+cmd+k`.

## Main parts

| Name | What it is for |
|---|---|
| [`ch`](/packages/hotkeys/all#ch), [`of`](/packages/hotkeys/all#of) | write a key: a character's, or one with a name |
| [`on`](/packages/hotkeys/all#on) | one key sends a message |
| [`Action`](/packages/hotkeys/all#action), [`bind`](/packages/hotkeys/all#bind) | a table of what the app does, and its keys bound |
| [`Map`](/packages/hotkeys/all#map) | the person's own keys: `of`, `set`, `reset`, `file`, `load` |
| [`Map.hint`](/packages/hotkeys/all#map), [`label`](/packages/hotkeys/all#label) | keys as the person reads them |
| [`Map.refuses`](/packages/hotkeys/all#map) | why an action cannot have these keys |

## Limits

- On Linux Blood itself finds the key held with Ctrl; a letter alone stays what the layout types there.
- A sign the Latin layout types with Shift, as `?`, is only heard where the person's own keyboard types it.
- The person can record one key with what is held, not a sequence.
- A key held down, and a key let go, are not told apart: Blood's window does not say.
- `refuses` knows the keys macOS takes by itself, not those the person gave another app.

{{every hotkeys}}
