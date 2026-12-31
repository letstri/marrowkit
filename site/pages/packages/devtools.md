---
title: Devtools
code: devtools
line: A window beside your app, while you work on it. It shows what goes on in yours, and where in your code it comes from.
section: Libraries
order: 27
---

In code this package is `devtools`, and its window is a file of the components: `kit/devtools.blood`. An app you build for people has nothing of it.

{{frame devtools}}

## Add it

In your app's folder:

```sh typed=once
marrow add devtools
```

Then give your app a second entry, in a folder `dev` beside `main.blood`. This is the whole of the one in [examples/tasks](https://github.com/wannabespace/marrowkit/tree/main/examples/tasks), which `blood run tasks.dev.main` starts:

```blood file=examples/tasks/dev/main.blood region=entry
```

It is your `main` with `run_dev` for `run`, and `DesktopDev` for `Desktop`. What `main` does before its window belongs here too, and the first line above all if the app [updates itself](/packages/update): without it, each start of the updater is your whole app again.

Press Option+Command+I in your app, or Control+Shift+I where there is no Command key.

## What it shows

| Page | What is there |
|---|---|
| Elements | each element with its size, its place, its name for a screen reader, its Tab stop and its line in your code; likely mistakes first. **Point**, then press anything in your app |
| Speed | how long a frame takes and how much of it is your `draw`, the slowest of late, and whether something draws without need |
| Hotkeys | what works now and where, and which shortcut another one hides |
| Look | dark, right to left, reduced motion, slow motion, larger text, a small window, each at a press |

## Show a library, or your own

The last lines of that entry: `dev.page` makes a page of rows, and gives back what you pressed in it.

`route`, `async` and `form` each have a `told`, which is rows of three words: a name, how it stands, what can be asked. Rows of your own work the same, so anything your app keeps can have a page.

- **Router**: where you are, what Back and Forward go to, and a field for any address.
- **Async**: each question, whether it is loading, fresh, stale or failed, and since when. Load it again, forget it, hold it loading, or make it fail.
- **Form**: `dev.page("Form", a.form.told(wrong))` says of each field whether it was changed and left, and what its error waits for.

## Known limits

- **The line in your code is found by the element's key**, among the `.blood` files of the folder you start it from. A key made of data is not found; you are told the nearest element round it that is.
- **Slow motion** slows what the components move, and not a number of your own that moves by `View.spring`.
- **Larger text** does not reach what your app measured itself.
- **The time of a frame** leaves out the graphics card.
- It reads parts of Blood's `ui` that are not promised, so a new Blood can break it.

{{every devtools}}
