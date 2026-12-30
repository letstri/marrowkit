---
title: Save files and work in the background
line: At the end the notes are still there after you close the app, and a button backs them up.
section: Build
order: 6
step: yes
---

Skip this page if your app keeps nothing and starts no other program.

## Add the package

`flow` does both.

```sh typed=step
marrow add flow
```

## Keep something

`flow.Kept` is a folder of small files. The notes are read once, before the window opens:

```blood file=examples/path/5-files/main.blood line="let kept" until="let jobs"
```

`run_each` is `run` with your own work once a turn. There `save` writes them if they changed:

```blood file=examples/path/5-files/main.blood line="if mine"
```

`store.blood` turns the text of the file back into notes. A file it cannot read is left alone and never written over.

```blood file=examples/path/5-files/store.blood region=notes_of
```

## Run something beside the window

A long command would freeze the window if you waited for it. `flow.Jobs` starts it, and each turn of the loop asks whether it has ended:

```blood file=examples/path/5-files/main.blood line="if a.backup == Backup.Asked" to="if jobs.poll"
```

The button shows that it is at work. `busy` also stops a second press:

```blood file=examples/path/5-files/app.blood line="let busy" to="button("
```

## Wait for something

For what has to be fetched before it can be shown, [`flow.Resource`](/packages/flow) knows whether it is coming, here or failed, and [`suspense`](/components/suspense) draws each of those. Notes does not need it.

## Run it

{{files 5-files}}

```sh typed=step
blood run
```

Add a note, close the window, run it again: the note is there. Back up puts `notes-backup.tar.gz` in your home folder.
