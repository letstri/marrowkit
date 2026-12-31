---
title: Updater
code: update
line: An installed app fetches its next version and is that version the next time it starts.
section: Libraries
order: 27
---

In code this package is `update`. [Update it](/start/updates) puts it in an app. It works once the app is signed and its files are on a server.

{{add update}}

## A small example

{{include docs/UPDATE.md#Two places}}

## Main parts

| Name | What it is for |
|---|---|
| [`asked`](/packages/update/all#asked), [`run`](/packages/update/all#run) | first in `main`: the work is done by the app started a second time |
| [`Updates`](/packages/update/all#updates) | the updates of the running app |
| [`Updates.tick`](/packages/update/all#updates-tick) | once in each turn of the loop |
| [`Updates.check`](/packages/update/all#updates-check) | a person asked |
| [`Updates.restart`](/packages/update/all#updates-restart) | takes the new version |
| [`Updates.restart_unused`](/packages/update/all#updates-restart-unused) | takes it while nobody uses the app |
| [`State`](/packages/update/all#state), [`State.words`](/packages/update/all#state-words) | what there is to tell, in a sentence |
| [`Settings`](/packages/update/all#settings) | when it looks |

## A restart nobody asked for

{{include docs/UPDATE.md#A restart nobody asked for}}

## What it needs of the app

{{include docs/UPDATE.md#What it needs of the app}}

## On Linux

{{include docs/UPDATE.md#On Linux}}

## On Windows

{{include docs/UPDATE.md#On Windows}}

## Limits

{{include docs/UPDATE.md#Limits}}

{{every update}}
