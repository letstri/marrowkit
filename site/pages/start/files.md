---
title: Save files and work in the background
line: At the end the notes are still there after you close the app, and a button backs them up.
section: Build
order: 6
step: yes
---

Skip this page if your app keeps nothing and starts no other program.

## Add two packages

`native` is what the system has for an app, files among it; `async` waits for things. A library comes by Blood's own command, long because Blood has no package registry yet: copy it.

{{adding native}}

{{adding async}}

## Keep something

`native.Kept` is a folder of small files. The notes are read once, before the window opens:

```blood file=examples/path/5-files/main.blood line="let kept" until="let pool"
```

`run_each` is `run` with your own work once a turn. There `save` writes them if they changed:

```blood file=examples/path/5-files/main.blood line="if mine"
```

`store.blood` turns the text of the file back into notes. A file it cannot read is left alone and never written over.

```blood file=examples/path/5-files/store.blood region=notes_of
```

## Run something beside the window

A long command would freeze the window if you waited for it. So the app asks, and a function answers on a thread beside the window:

```blood file=examples/path/5-files/store.blood region=work
```

The button asks:

```blood file=examples/path/5-files/app.blood line="Msg.Backup =>"
```

Each turn of the loop, the pool starts what was asked and brings what was answered:

```blood file=examples/path/5-files/main.blood line="turn.redraw = pool.turn" to="turn.wake_at"
```

The button shows that it is at work:

```blood file=examples/path/5-files/app.blood line="let busy" to="button("
```

## Wait for something

What has to be fetched before it can be shown is asked the same way, and [`suspense`](/components/suspense) draws the waiting. [All `async` does](/packages/async). Notes does not need it.

## Run it

`store.blood` is new, and the other two change. Copy each into the app's folder:

{{files 5-files}}

```sh typed=step
blood run
```

Add a note, close the window, run it again: the note is there. Back up puts `notes-backup.tar.gz` in your home folder.
