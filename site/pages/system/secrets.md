---
title: Passwords and tokens
line: Keep a secret where the system keeps its own, never in a file.
section: Native
order: 54
---

Each example asks `a.system`, the system in your app's state: [Native](/system#ask-from-a-button) puts it there.

## Keep one, and read it

A secret is a text with a name. Keep it:

```blood file=examples/everything/calls.blood region=keep_token
```

Read it back, also the next time the app runs:

```blood file=examples/everything/calls.blood region=read_token
```

`Msg.Token` is the message to send when there is an answer. And remove it:

```blood file=examples/everything/calls.blood line="fn drop_token"
```

## The answer

Whatever you asked, the answer is in `system.secret_answer` while your message is in `update`:

```blood file=examples/everything/system.blood region=secret
```

`Is` has the text, `Kept` and `Dropped` say that it was done, and `Absent` that there is no such secret. Three more need something of you:

| Answer | What to do |
|---|---|
| `Locked` | ask again with `true` when the person presses something: the system then asks for their password |
| `Refused` | this app kept it when it was signed another way: have it typed anew and keep it again. If keeping it is `Refused` too, another app has taken the name: nothing was written, so use another name |
| `Unavailable` | there is no store. Nothing was written anywhere else: keep it in memory, and ask for it at the next start |

Only text is kept. Turn bytes into Base64 first. The answer prints as "Is", without the text, so it does not end up in a log by accident.

## What this protects from

It protects a secret from other people who use the computer, from someone who takes the disk or a backup, and from a file left where it should not be. On a Mac another program that asks for it has to be allowed by the person first. On Linux any program of the person's can read it while the keyring is open: [below](#on-linux).

Nothing protects it from a program that reads your app's memory or its screen. The name a secret is under is not secret.

## Read one without a window

A program with no window makes one turn itself, and the answer is there:

```blood file=examples/everything/alone.blood region=alone
```

## On a Mac

It is the login keychain. Your app is known by its signature, so sign it with the same identity each time. A build signed for this Mac alone is a new app to the keychain each time you build it: what the last one kept answers `Refused`, and keeping it anew works.

## On Linux

It is the desktop's keyring, GNOME's or KDE's, which any program of the person's can read while it is open. For a secret worth a question, keep it in a keyring of your app's own:

```blood file=examples/everything/calls.blood region=keep_apart
```

The person chooses its password the first time, and types it at each later use, so read it once and hold it while your app runs. It stays there until you drop it.

In Flatpak and Snap your app needs no permission for the keyring, and no other app there can read its secrets.

A server or a small window manager often has none, and the answer is `Unavailable`.
