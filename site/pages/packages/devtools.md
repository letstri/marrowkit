---
title: Devtools
code: devtools
line: A window beside your app while you work on it. It shows what each thing on the screen is, and which line of your code it comes from.
section: Libraries
order: 26.5
---

A button is two points too low, or a key does nothing, and the code does not say why. Devtools is a window beside your app: press anything in the app, and it says what that is, how large, what is wrong with it, and where in your code it is written.

{{frame devtools}}

It is for an app made of the [components](/components). People who get your app never see it, and nothing of it is in what you build.

## Add it

In your app's folder:

```sh typed=once
marrow add devtools
```

Put this in a new file beside `main.blood`, named `dev.blood`:

```blood file=examples/panes/dev.blood name=dev.blood
```

Write your app's name for `panes`, in all six places. What stands in the round brackets of `run_dev` is what your own `main` gives to `run`: the title, the size, the state and the two functions.

## Open it

```sh typed=once
blood run panes.dev.main
```

Your app opens as always, with your app's name for `panes` here too. Press Option+Command+I in it, on Linux and Windows Control+Shift+I, and Devtools opens beside it. The same keys close it. `blood run` still opens the app alone.

## Find the line of a button

Press **Point** in Devtools, then the button in your app. The button is not pressed: Devtools shows its size, its place, its colours, what a screen reader says of it, and its line in your code.

Above it stand the likely mistakes of the whole window: words that are cut, a button with no name, a colour that is hard to read. Press one to see where it is.

## The other pages

| Page | What it tells you |
|---|---|
| Speed | how long a frame takes, how much of it is your own `draw`, and whether something draws without need |
| Hotkeys | which keys work now, where each is written, and which one is never heard because another has the same keys |
| Look | your app dark, from right to left, with less motion, slowed down, with larger text or in a small window, each at a press |

## A page for Router, Async and Form

An app that does something in each turn of its loop has `run_each` in its `main`. Here that is `run_dev_each`, and its function gets one thing more, `dev`. `dev.page` adds a page to the window:

```blood file=examples/tasks/dev.blood region=pages
```

- `"Router"` is the page's name, and `a.nav.told()` its rows. `nav` and `data` are this app's own names for its history and its cache.
- `dev.page` gives back what you pressed in a row, and `asked` does it.

| Library | What its page shows | What you can press |
|---|---|---|
| [Router](/packages/router) | where the app is, and where Back and Forward go | go to any of them, or to an address you type |
| [Async](/packages/async) | each question: loading, fresh, old or failed, and since when | load it again, forget it, keep it loading, make it fail |
| [Form](/packages/form) | each field: changed or not, and what its error waits for | |

To see how your app looks while it loads, keep a question loading. Form's page is one line, where `wrong` is the list your own check returns: `let _ = dev.page("Form", a.form.told(wrong))`.

A row is three texts: a name, what there is to say, and what can be pressed, with a comma and a space between. So anything else your app keeps can have a page too.

## Limits

- Run it in your app's folder: the lines are found in the `.blood` files there.
- A name made while the app runs, as `"${task.name}"`, is not in your code. Devtools then names the nearest thing around it that is.
- Larger text leaves alone what your app measured itself, and slow motion what moves by `View.spring`.
- The time of a frame is without the graphics card's part.
- It reads parts of Blood's `ui` that may change with a new Blood.

{{every devtools}}
