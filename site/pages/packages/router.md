---
title: Router
code: router
line: Each screen of an app has an address, so it can be gone back to, saved, opened from a link and tested.
section: Libraries
order: 21
---

An app with more than one screen has to know which one it is on, and where Back leads. `router` remembers that for you. An app of one screen does not need it.

{{add router}}

## The first two screens

A list of notes and one note, with no window yet. Put this in `main.blood`, in place of what is there:

```blood file=examples/first/router.blood name=main.blood
```

```sh typed=once
blood run
```

It prints where it is after each move:

```text typed=tree
Now at Screen.Note { id: 7 }.
Back at Screen.All.
```

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `namespace screens` is the app's name, the one `blood new` was given. In an app of your own, keep the line you have.
- `enum Screen` is your list of screens. A screen can carry what it shows: `Note { id: u64 }` is one note, by its number.
- `@derive(Copy, Eq, Show)` has Blood write three things for `Screen`: how to copy one, compare two and print one.
- `router.History.new(Screen.All)` is where the app is and was. It begins on the screen you give it.
- `history.push(…)` goes to a screen. `history.back()` goes back. `history.now()` is the screen it is on.
- `let _ =` throws an answer away. `push` and `back` answer whether they moved, and here nobody asks.
- `"Now at ${history.now()}."` puts a value into a text.
- `needs { std.sys.Stdio }` says that `main` prints. `fails { std.sys.IoError }` says that printing can fail, and `?` passes such a failure on.

## Back and Forward buttons

A button is live only when there is somewhere to go. The history says so. This goes on where the first program went to note 7. From here on the examples are parts of a test: `assert` stops it unless what follows is true.

```blood file=examples/small/screens.blood region=buttons
```

## An address for each screen

An address is a text such as `/notes/7`. With one, a screen can be saved in a file, sent in a link and named in a test. You say two things: how a screen is written, and how an address is read.

```blood file=examples/small/screens.blood region=screens
```

- `impl router.Route for Screen` gives `Screen` the two functions `router` asks for.
- `match` takes each screen in turn. Blood refuses it when one is left out.
- `Option<Screen>` is a screen or nothing: `.Some(screen)` or `.None`. An address that is no screen is `.None`.
- `router.Pattern.new("/notes/:id")` reads addresses of that shape. `:id` is a part with a name, and `note.u64("id")` is that part as a number.
- `?` after a value that may be nothing ends the function with `.None` when it is.

## Open a screen from a link

`open` takes an address. It goes there and answers `true`, or stays and answers `false`:

```blood file=examples/small/screens.blood region=link
```

## In a window

The app keeps the history in its state, draws the screen it is on, and a button sends a message that calls `push`. [A second screen](/start/screens) does that step by step, in the app of the path.

## Test the addresses

One line for each screen says that its address leads back to it. Run it with `blood test`:

```blood file=examples/small/screens.blood region=round
```

## Going further

### A screen in place of another

`replace` puts a screen where the present one is, so Back does not return to it. `reset` goes to the first screen and forgets the rest:

```blood file=examples/small/screens.blood region=home
```

### Who may go where

`go` is `push` with a question first. Your function answers `.Pass`, `.Refuse` or `.Redirect`, and reads your own state to decide:

```blood file=examples/small/screens.blood region=guard
```

The braces after `go(…)` are a function handed to it: it gets the screen left and the screen asked for. `go` answers what came of it: `.Moved`, `.Redirected`, `.Same` or `.Refused`.

### What stands after the question mark

`/find?q=buy milk` carries a search in its address. `parse` gets it as `at.search`, and `router.href` writes it:

```blood file=examples/small/screens.blood region=search
```

## Main parts

| Name | What it is for |
|---|---|
| [`Route`](/packages/router/all#route) | what your list of screens has to say: its address, and which one an address is |
| [`History`](/packages/router/all#history) | where the app is and where it was |
| [`Pattern`](/packages/router/all#pattern) | reads an address such as `/notes/:id` |
| [`Search`](/packages/router/all#search) | what stands after `?` in an address |
| [`Location`](/packages/router/all#location), [`href`](/packages/router/all#href) | an address taken apart, and put together |
| [`Guard`](/packages/router/all#guard) | says who may go where |
| [`round_trips`](/packages/router/all#round-trips) | for a test: an address leads back to its screen |

## Limits

- An address with a bad escape, or with a `.` or `..` part, is no screen: nothing is guessed.
- A slash at the end and an empty part are ignored. Capitals matter: `/Notes` is not `/notes`.
- In a path `+` is a plus. After `?` it is a space.
- A history keeps 128 screens. Past that it forgets the oldest, never the first.
- `back`, `forward` and `replace` do not ask your function of `go`.
- No part of a pattern can be left out, and an address is a path, not a whole URL with a host.
- Where a screen was scrolled is not kept.

{{every router}}
