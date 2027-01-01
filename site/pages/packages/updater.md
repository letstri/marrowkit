---
title: Updater
code: updater
line: An installed app fetches its next version and is that version the next time it starts.
section: Libraries
order: 27
---

People keep the version of your app they once installed, unless the app updates itself. `updater` fetches your next version while the app runs, proves that you made it, and the app is that version the next time it starts.

It only has work to do in an app that is signed and whose files are on a server. [Update it](/start/updates) does all of that, step by step.

{{add updater}}

## The first question

A program that asks once whether there is a newer version, and prints the answer. It has no window. Put this in `main.blood`, in place of what is there:

```blood file=examples/first/updater.blood name=main.blood
```

```sh typed=once
blood run
```

```text typed=tree
This copy runs from its source, so it does not update itself.
```

That is the true answer here: only an installed, signed app updates. In such an app the same lines say that this is the newest version, or how much of the next one has come.

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `namespace updates` is the app's name, the one `blood new` was given. In an app of your own, keep the line you have.
- `main() -> u8` returns a number to the system as the program ends. `0` means all went well.
- `provide { std.sys.Host }` gives `main` the computer: its files, its clock, the programs it can start.
- `if updater.asked() { return updater.run() }` comes first in `main`. Left out, updates do not work.
- `updater.Updates.open(updater.Settings {}, now)` is the updates of the running app. `Settings {}` is every setting as it comes. `now` is the time, which you read from the clock.
- `updates.check(now)` is a person asking, as from a menu. Then it says all: looking, how much is here, that this is the newest, or why not.
- `updates.tick(now)` lets it work a little. An app calls it once in each turn of its loop. `let _ =` throws its answer away.
- `updates.state.words()` is what there is to tell, as a sentence.
- `updates.close()` as the app quits: a download goes on the next time.

## In an app's loop

An app does not ask once and end. It lets `tick` run in every turn of its loop, and shows what the state says when `tick` answers that there is news. Here a `for` of three turns stands for the loop:

```blood file=docs/UPDATER.md fence="namespace myapp"
```

- `updates.tick(now)` is true when there is something new to say. By itself that is one of two things: a version is ready, or the last one did not start well and the one before it is back.
- `updates.wait_ms(now, 10)` is how long the loop may sleep before the next turn.
- A version that is ready is what starts the next time the app is opened. Nobody has to press anything.

In a window the same lines go into the loop the components run: [Update it](/start/updates) has them.

## A button that restarts

`updates.restart()` takes the new version now. When it answers true, quit the app as a person would: it starts again as the new version. `updates.dismiss()` puts away what was said.

## When it looks

Twenty seconds after the app starts, and then every six hours. A look that gets no answer, as with no network, says nothing and is tried again in a few minutes. `Settings { first, every }` changes the two times, and `Settings { channel }` looks for another line of versions, as a beta.

## What it needs of the app

Three things, and `marrow` does each as it builds: [Update it](/start/updates), step by step.

- The app is signed. On a Mac that is your Developer ID, on Linux and Windows the key in `marrow.json`.
- `updates` in [`marrow.json`](/marrow#marrow-json) says where the versions are: MarrowKit Release, a repository on GitHub, or a folder on a server of yours.
- The built files are there. `marrow release` puts them there.

## Going further

### A restart nobody asked for

An open app is never restarted by itself, unless you write one line in the loop, after `tick`:

```blood file=docs/UPDATER.md fence="if updates.restart_unused"
```

`free` is what only your app knows: no work going on, nothing being sent, no dialog, nothing half written that a restart would lose. The answer is true, and the app is to quit, when a version is ready, `free` is true, and nobody has used the app for 30 minutes. Each version is tried this way once.

It works on a Mac. Linux and Windows do not tell an app whether it is used, so there a version comes with a press or a quit.

### On Linux and Windows

The same lines in the app, and the same words. On Linux the AppImage takes the place of the old one. A copy installed as a .deb says that the system updates it, and asks nothing. On Windows the app's folder is changed as the app ends.

## Main parts

| Name | What it is for |
|---|---|
| [`asked`](/packages/updater/all#asked), [`run`](/packages/updater/all#run) | first in `main`, or updates do not work |
| [`Updates`](/packages/updater/all#updates) | the updates of the running app |
| [`Updates.tick`](/packages/updater/all#updates-tick) | once in each turn of the loop |
| [`Updates.check`](/packages/updater/all#updates-check) | a person asked |
| [`Updates.restart`](/packages/updater/all#updates-restart) | takes the new version |
| [`Updates.restart_unused`](/packages/updater/all#updates-restart-unused) | takes it while nobody uses the app |
| [`State`](/packages/updater/all#state), [`State.words`](/packages/updater/all#state-words) | what there is to tell, in a sentence |
| [`Settings`](/packages/updater/all#settings) | when it looks |

## Limits

- A copy run from its source, opened from a disk image, on another disk than the home folder's, or in a folder the person may not change does not update itself. It says which when asked.
- So does one that is not signed with your Developer ID, on a Mac.
- The whole app is fetched each time, not what changed.
- A proxy set in System Settings is not used.

{{every updater}}
