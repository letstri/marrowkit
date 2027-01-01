---
title: Hotkeys
code: hotkeys
line: For what your app does from the keyboard, on whatever keyboard the person has.
section: Libraries
order: 24
---

An app should answer the keyboard: Command-K to search, Command-N for a new note. `hotkeys` has a key send a message. It also writes the key as the system writes it, and lets the person change it. An app with [components](/components) has this library already.

{{add hotkeys}}

## The first key

A window that hears one key. Put this in `main.blood`, in place of what is there:

```blood file=examples/first/hotkeys.blood name=main.blood
```

```sh typed=once
blood run
```

A window opens and says "Hold Command or Ctrl, and press K". Do so, and it says "Search".

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `namespace mail` is the app's name, the one `marrow new` was given. In an app of your own, keep the line you have.
- A window is three things: a state, a function that draws it and a function that changes it. Here the state is one text, `said`.
- `draw` gets the state and the view, `v`. `mut v` means it may change the view: it puts things in it. `v.label(said)` puts the text in the window.
- `hotkeys.ch('k', cmd: true)` is a key: the character `k` with one more held. `cmd` is Command on a Mac and Ctrl on Linux and Windows.
- `hotkeys.on(mut v, key, "Search")` has that key send a message, here the text `"Search"`. It works anywhere in the window.
- `update` gets each message and changes the state. `move msg` means the message is handed over for good.
- `provide { ui.WindowHost }` gives `main` the system's windows, and `ui.app.run` opens one: its title, width, height, the first state, and the two functions.

For one or two keys this is all you need. [Keyboard and focus](/start/keyboard) does the same in an app with components.

A field that is typed in keeps its letters. K is a letter there, and Command-K still searches.

This small window hears the key that types `k`. On a keyboard whose K types another letter it needs one thing more: [Every keyboard](#every-keyboard).

## Write a key as the system does

`hotkeys.label` writes keys as the system does: `⌘K` on a Mac, `Ctrl+K` on Linux and Windows.

```blood file=examples/small/shortcuts.blood region=written
```

## More keys, in one table

With more of them, or once a menu and a button name them too, write them down once. The messages get names of their own, and the state holds what the person changed:

```blood file=examples/small/shortcuts.blood region=table
```

- `KeyMsg` is what can happen. `Keys { m: hotkeys.MapMsg }` carries the library's own messages.
- `hotkeys.Map` is the person's own keys. It is empty until they change one.
- `send: .Some(KeyMsg.Search)` is the message to send. `.None` is a key that does nothing for now: `Archive` has one only while a letter is picked.
- `picked: Option<u64>` is a number or nothing, and `a.picked is .Some(_)` is true when it is a number.
- `Inbox` has two keys: G, and then I within a second.

Bind the table where the window begins to draw, in place of `hotkeys.on`:

```blood file=examples/small/shortcuts.blood region=bind
```

The braces are a function handed to `bind`: it wraps a message of the library in one of yours. In `update`, hand such a message back:

```blood file=examples/small/shortcuts.blood region=update
```

## A button that names its key

```blood file=examples/small/shortcuts.blood region=hint
```

`a.keys.hint` is the key of an action as the person has it now. A menu's row, a list's row and a command of [the palette](/components/command) take the keys themselves, as `shortcut: a.keys.of(action)`, and write them so.

## Let the person change them

[`shortcut_field`](/components/shortcut) is a button with an action's keys, that takes others once it is pressed. It refuses keys that the system or another action has, and says so. Keep what was changed in a file:

```blood file=examples/small/shortcuts.blood region=file
```

Section 61 of [examples/everything](https://github.com/wannabespace/marrowkit/tree/main/examples/everything) does all of this.

## A test of your table

`refuses` says why an action cannot have its keys: another action has them, or the system. Nothing said means the table is good:

```blood file=examples/small/shortcuts.blood region=clashes
```

## Every keyboard

On a Ukrainian keyboard the key of K types л. Blood's window hands an app that letter, and Command-K does nothing. With the components' `run` you have nothing to do about it: Command-K is the key that the Mac's own menus call Command-K, on every layout, also when the person switches it while the app is open. That holds for every key your app binds, with `hotkeys` or with `v.key`.

A letter alone, as J, is heard from the key of J on such a keyboard too.

## Going further

### A loop of your own

`ui.app.run`, as in the first example, and a loop you write yourself know nothing of layouts. In a loop of your own, keep a `hotkeys.Layout`, let `main` provide `hotkeys.Keyboard`, and write one line in the loop, before the first key: `if layout.follow() { runner.invalidate(window) }`. For a letter alone, call `hotkeys.latin(mut v, layout)` as the last thing drawn.

### The same keys in the menu bar

The menu bar and a shortcut from anywhere are [Native](/system)'s, and take keys as text. `hotkeys.text(a.keys.of(action))` is that text: `shift+cmd+k`.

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
