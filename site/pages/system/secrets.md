---
title: Passwords and tokens
line: Keep a secret where the system keeps its own, never in a file.
section: The system
order: 54
---

```blood file=examples/everything/calls.blood region=keep_token
```

```blood file=examples/everything/calls.blood region=read_token
```

`drop_secret` removes it. Whatever you asked, the answer is in `system.secret_answer` while your message is in `update`:

```blood file=examples/everything/system.blood region=secret
```

Handle every answer. `Locked` means the person has to unlock their keychain first, `Refused` that they or the system said no, and `Unavailable` that there is nowhere to keep it. `native` never writes the secret to a file instead. If your app does, tell the person.

The answer prints as "Is", without the text, so it does not end up in a log by accident.

## Without a window

A program with no window makes one turn itself, and the answer is there:

```blood file=examples/everything/alone.blood region=alone
```

## On a Mac

It is the login keychain. macOS may ask the person whether your app may read what it kept, after the app was signed another way than before: sign it with the same identity each time.

## On Linux

It is the desktop's keyring, GNOME's or KDE's. A server or a small window manager often has none, and the answer is `Unavailable`.
