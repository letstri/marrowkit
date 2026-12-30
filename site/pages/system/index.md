---
title: The Mac or Linux around your app
line: Menus, notifications, the tray, passwords, files and the rest that an app has of the system.
section: The system
order: 50
---

`native` gives your app what the system has for apps. It needs no other package, and an app pays only for what it calls.

{{add native}}

## How it works

Your app's state has a `system`. You ask it for something and name the message to send when there is an answer:

```blood file=examples/system/calls.blood region=ask_for_notes
```

The message comes to `update`, and the answer is in `system` while it is there:

```blood file=examples/system/app.blood region=answers
```

What the system tells by itself comes as one message too: a file was dropped on the window, the computer woke up, the person chose the dark look.

```blood file=examples/system/app.blood region=heard
```

## Put it in your app

The state, with the messages that will come:

```blood file=examples/system/app.blood region=state
```

And the window, with what asks the system once a turn:

```blood file=examples/system/main.blood region=main
```

`ID` is the app's identifier, the one in `ship.blood`.

## What there is

| | macOS | Linux |
|---|---|---|
| [Windows](/system/windows): kept where they were, on top, the red button's dot | yes | the size is kept |
| [Menus](/system/menus): the menu bar, a context menu | yes | no: use the components |
| [The tray](/system/menus#the-tray) | yes | where the desktop has one |
| [Notifications](/system/notifications), the number on the icon | yes | yes |
| [Passwords and tokens](/system/secrets) | the Keychain | the desktop's keyring |
| [Files](/system/files): open, save, drop, Trash, clipboard | yes | without dropping, recent files and the clipboard |
| [The app among others](/system/app): one copy, links, login, shortcuts | yes | yes, shortcuts where the desktop has them |
| [About the system](/system/facts): its version, language, look | yes | without the displays |

When a system has no such thing, nothing breaks: `update` hears `Unavailable` with its name, once, and the app goes on.

## What `ui` has already

Blood's own `ui` copies and pastes text, opens windows with a title and a least size, makes one full screen (`Cmds.fullscreen`) and speaks to screen readers. It is not repeated here.

## Test it

A test needs no system. `native.idle(ID)` is one that does nothing. Put the answer in it and call `update`:

```blood file=examples/system/app_tests.blood region=test
```

## Limits

{{include native/README.md#Limits}}
