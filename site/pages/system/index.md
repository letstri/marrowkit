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

A window is a loop, and each drawing is a turn of it. Once a turn the system does what you asked, and says what happened: the person chose the dark look, a file was dropped, a notification was pressed. Each comes to your app as a message.

A window needs Blood's `ui`. In the app's folder:

```sh typed=once
blood pkg add ui --allow-ffi --allow-callback=blood_ui_live_relayout_cb && blood pkg add ui.app --allow-ffi
```

Then put this in `main.blood`, in place of all below the `namespace` line:

```blood file=examples/first/native_window.blood region=window name=main.blood
```

```sh typed=once
blood run
```

A window opens and says Dark or Light. Choose the other look in the system's settings, and the window says the other.

- `App` is the window's state. It holds the system, so that every function can ask it.
- `Msg` is what the window can be told. Here that is one thing: draw again.
- `heard` gets each thing the system tells, and makes a message of yours of it. `Changed` is told when a fact changes, as the look.
- `shell` names the windows there are: one, with the number `0`, a title and a size.
- `draw` puts a word in the window. It reads the look anew each time it draws.
- `ui.app.Runner` is Blood's own loop, and `r.next` is one turn of it. It answers false once the window is closed.
- `native.turn(mut a.system, [shown], heard)` does what the app asked of the system, and returns the messages that came. `r.send` hands each to `update`, and the window is drawn again.
- `shown` is the window as the system knows it, so that a panel or a menu opens on the right one.
- `a.system.close()` lets go of the system as the app ends.

With the components you write no loop: their `run_each` has braces that run once a turn, and `native.turn` goes there. `marrow new myapp --template menu-bar` makes such an app, with an icon by the clock.

## Ask from a button

What a press asks for is asked in `update`, of the system in your state. Ask, and name the message to send when there is an answer. Here the person chooses files:

```blood file=examples/everything/calls.blood region=ask_for_notes
```

`WINDOW` is the window's number, `0` above: the panel belongs to that window.

The message comes to `update`, and the answer is in `system` while it is there:

```blood file=examples/everything/system.blood region=answers
```

## All that the system tells

To read in `update` all that the system tells, let `heard` pass each on:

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

- On Linux with Wayland alone, and no X11, a window cannot be moved, minimised, zoomed or kept on top by the app.
- On Linux a notification for later comes only while the app runs.
- On a Mac notifications, links, files that open the app and starting at login need the packaged app: [make it an application](/start/app).
- On Windows there is no menu bar, a notification needs the installed app, and a secret is at most 2560 bytes.
- How a menu, a panel or a notification looks is for your eye: no test sees it.
- Not made, and not planned: the Touch Bar, screen capture, crash reports, printing, Bluetooth, media keys, a spell checker, and web pages inside a window.

{{every native}}
