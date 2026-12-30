---
title: Native
code: native
line: Menus, notifications, the tray, passwords, files and the rest that an app has of the system.
section: Native
order: 50
---

In code this package is `native`. It gives your app what the system has for apps. It needs no other package, and an app pays only for what it calls.

{{add native}}

## How it works

Your app's state has a `system`. You ask it for something and name the message to send when there is an answer:

```blood file=examples/everything/calls.blood region=ask_for_notes
```

The message comes to `update`, and the answer is in `system` while it is there:

```blood file=examples/everything/system.blood region=answers
```

What the system tells by itself comes as one message too: a file was dropped on the window, the computer woke up, the person chose the dark look.

```blood file=examples/everything/system.blood region=heard
```

## Put it in your app

The state has these fields, beside the app's own:

```blood file=examples/everything/app.blood region=state
```

And the window, with what asks the system once a turn:

```blood file=examples/everything/main.blood region=main
```

`ID` is the app's identifier, the one in `ship.blood`. Here the components' `run_each` runs the loop and hands the window to `native.turn` once a turn. In a loop of your own the same lines stand after `Runner.next`, with the window's handle from `Runner.window_handle`.

## What there is

| | macOS | Linux | Windows, early |
|---|---|---|---|
| [Windows](/system/windows): kept where they were, on top, a title bar of your own | yes | the size is kept, the rest through X11 | yes |
| [Menus](/system/menus): the menu bar, a context menu | yes | no: use the components | a context menu alone |
| [The tray](/system/menus#the-tray) | yes | where the desktop has one | yes |
| [Notifications](/system/notifications), the number on the icon | yes | yes | yes, once installed |
| [Passwords and tokens](/system/secrets) | the Keychain | the desktop's keyring | the Credential Manager |
| [Files](/system/files): open, save, drop, Trash, clipboard | yes | without dropping and the clipboard | yes |
| [The app among others](/system/app): one copy, links, login, shortcuts | yes | yes, shortcuts where the desktop has them | yes |
| [About the system](/system/facts): its version, language, look | yes | without the displays | without the displays |

When a system has no such thing, nothing breaks: `update` hears `Unavailable` with its name, once, and the app goes on.

## What `ui` has already

Blood's own `ui` copies and pastes text, opens windows with a title and a least size, and speaks to screen readers. It is not repeated here.

## Test it

A test needs no system. `native.idle(ID)` is one that does nothing. Put the answer in it and call `update`:

```blood file=examples/everything/system_tests.blood region=test
```

## Limits

{{include docs/NATIVE.md#Limits}}
