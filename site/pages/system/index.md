---
title: Native
code: native
line: Menus, notifications, the tray, passwords, files and the rest that an app has of the system.
section: Native
order: 50
---

`native` gives your app what the system has for apps: a menu bar, an icon by the clock, notifications, a place for passwords, the panel that chooses a file. It needs no other library.

## What there is

| | macOS | Linux | Windows |
|---|---|---|---|
| [Windows](/system/windows): kept where they were, on top, a title bar of your own | yes | the size is kept, the rest through X11 | yes |
| [Menus](/system/menus): the menu bar, a context menu | yes | no: use the components | a context menu alone |
| [The tray](/system/menus#an-icon-by-the-clock) | yes | where the desktop has one | yes |
| [Notifications](/system/notifications), the number on the icon | yes | yes | yes, once installed |
| [Passwords and tokens](/system/secrets) | the Keychain | the desktop's keyring | the Credential Manager |
| [Files](/system/files): open, save, drop, Trash, clipboard | yes | without dropping and the clipboard | yes |
| [The app among others](/system/app): one copy, links, login, shortcuts | yes | yes, shortcuts where the desktop has them | yes |
| [About the system](/system/facts): its version, language, look | yes | without the displays | without the displays |

When a system has no such thing, nothing breaks: `update` hears `Unavailable` with its name, once, and the app goes on.

[The app's own files](/system/own-files) is where it keeps something between two runs, and finds the pictures and sounds it brings.

Blood's own `ui` copies and pastes text, opens a window with a title, and speaks to screen readers. That is not repeated here.

{{add native}}

## The first question

A program that asks the system what it is, and prints the answer. It has no window. Put this in `main.blood`, in place of what is there:

```blood file=examples/first/native.blood name=main.blood
```

```sh typed=once
blood run
```

It prints the system's name and version, the language the person reads, and the look they chose:

```text typed=tree
macOS 15.6, in en, dark
```

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `namespace about` is the app's name, the one `blood new` was given. In an app of your own, keep the line you have.
- `main() -> u8` returns a number to the system as the program ends. `0` means all went well.
- `provide { std.sys.Host, native.Desk }` gives `main` the computer, and the desktop around the app.
- `native.open<u8>("com.example.about")` is the system, for this app. The text is the app's id, the `id` of its `marrow.json` once it has one. `u8` is the kind of message the app gets back: this program gets none, so any type will do.
- `system.facts` is what is known of the system now. `facts.dark` is true or false, and `if … { "dark" } else { "light" }` makes a word of it.
- `std.sys.Stdio.eprintln(…)` prints a line. `"${facts.name}"` puts a value into a text.

[About the system](/system/facts) has every fact.

## In a window

A window is a loop, and each drawing is a turn of it. There you ask the system for something, and it is done in the next turn. What the person then chose comes back as a message.

This is `main` of an app with an icon by the clock, whose menu opens a small window. `marrow new myapp --template menu-bar` makes the whole app:

```blood file=templates/menu-bar.blood line="pub fn main" to=""
```

- `ID` is the app's id, as above. `native.first(ID)` is false when the app runs already.
- `native.open<Msg>(ID)` is the system again, for an app whose messages are `Msg`.
- `system.tray(…)` asks for the icon and its menu. `native.item("Open", "", Msg.Open)` is a row of the menu: its words, its shortcut, and the message a press sends.
- `run_each` is the components' loop. The braces after `update` run once in each turn.
- `native.turn(mut system, [shown], …)` does what was asked, and returns the messages that came. `turn.sends` hands them to `update`. `shown` is the window, so that a panel knows which one it belongs to.
- `turn.fds = system.fds()` has the loop turn again when the system has something to say.

## Ask from a button

What a press asks for is asked in `update`. So keep the system in your state, beside the app's own fields:

```blood file=examples/everything/app.blood line="system: native.System<Msg>"
```

Ask, and name the message to send when there is an answer. Here the person chooses files:

```blood file=examples/everything/calls.blood region=ask_for_notes
```

`WINDOW` is the number you gave the window, the `id` of its `native.Shown`: the panel belongs to that window.

The message comes to `update`, and the answer is in `system` while it is there:

```blood file=examples/everything/system.blood region=answers
```

## What the system tells by itself

A file was dropped on the window, the computer woke up, the person chose the dark look. Each is an event. The function handed to `native.turn` makes a message of yours of it, or answers `.None` for one you do not need:

```blood file=examples/everything/system.blood line="pub fn heard"
```

Then `update` reads it:

```blood file=examples/everything/system.blood line=".Heard { event }" until=".Slept"
```

## Test it

A test needs no system. `native.idle(ID)` is one that does nothing. Put the answer in it and call `update`:

```blood file=examples/everything/system_tests.blood region=test
```

## Limits

{{include docs/NATIVE.md#Limits}}

{{every native}}
