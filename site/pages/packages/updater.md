---
title: Updater
code: updater
line: An installed app fetches its next version and is that version the next time it starts.
section: Libraries
order: 27
---

[Update it](/start/updates) puts this library in an app. It works once the app is signed and its files are on a server.

{{add updater}}

## A small example

{{include docs/UPDATER.md#Two places}}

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

## A restart nobody asked for

{{include docs/UPDATER.md#A restart nobody asked for}}

## What it needs of the app

{{include docs/UPDATER.md#What it needs of the app}}

## On Linux

{{include docs/UPDATER.md#On Linux}}

## On Windows

{{include docs/UPDATER.md#On Windows}}

## Limits

{{include docs/UPDATER.md#Limits}}

{{every updater}}
