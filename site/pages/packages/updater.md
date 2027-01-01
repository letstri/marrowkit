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
- `if updater.asked() { return updater.run() }` comes first in `main`. A new version is put in place by this same program, started a second time for that alone, and this line is where it does that work. Left out, updates do not work.
- `updater.Updates.open(updater.Settings {}, now)` is the updates of the running app. `Settings {}` is every setting as it comes. `now` is the time, which you read from the clock.
- `updates.check(now)` is a person asking, as from a menu. Then it says all: looking, how much is here, that this is the newest, or why not.
- `updates.tick(now)` lets it work a little. An app calls it once in each turn of its loop. `let _ =` throws its answer away.
- `updates.state.words()` is what there is to tell, as a sentence.
- `updates.close()` as the app quits: a download goes on the next time.

## In an app's loop

An app does not ask once and end. It lets `tick` run in every turn of its loop, and shows what the state says when `tick` answers that there is news. Here a `for` of three turns stands for the loop:

{{include docs/UPDATER.md#Two places}}

In a window the same lines go into the loop the components run: [Update it](/start/updates) has them, with a button that restarts.

## What it needs of the app

{{include docs/UPDATER.md#What it needs of the app}}

## On Linux

{{include docs/UPDATER.md#On Linux}}

## On Windows

{{include docs/UPDATER.md#On Windows}}

## Going further

### A restart nobody asked for

{{include docs/UPDATER.md#A restart nobody asked for}}

## Main parts

| Name | What it is for |
|---|---|
| [`asked`](/packages/updater/all#asked), [`run`](/packages/updater/all#run) | first in `main`: the work is done by the app started a second time |
| [`Updates`](/packages/updater/all#updates) | the updates of the running app |
| [`Updates.tick`](/packages/updater/all#updates-tick) | once in each turn of the loop |
| [`Updates.check`](/packages/updater/all#updates-check) | a person asked |
| [`Updates.restart`](/packages/updater/all#updates-restart) | takes the new version |
| [`Updates.restart_unused`](/packages/updater/all#updates-restart-unused) | takes it while nobody uses the app |
| [`State`](/packages/updater/all#state), [`State.words`](/packages/updater/all#state-words) | what there is to tell, in a sentence |
| [`Settings`](/packages/updater/all#settings) | when it looks |

## Limits

{{include docs/UPDATER.md#Limits}}

{{every updater}}
