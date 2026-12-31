---
title: Router
code: router
line: Each screen of an app has an address, so it can be gone back to, saved, opened from a link and tested.
section: Libraries
order: 21
---

An app of one screen does not need it. [A second screen](/start/screens) adds a second screen with it.

{{add router}}

## A small example

Go to a screen, and back:

```blood file=examples/small/screens.blood region=moves
```

Open one from a link:

```blood file=examples/small/screens.blood region=link
```

The screens are your own list. For each you say its address, and which screen an address is:

```blood file=examples/small/screens.blood region=screens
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

## Rules worth knowing

{{include docs/ROUTER.md#Rules worth knowing}}

## Limits

{{include docs/ROUTER.md#Not here}}

{{every router}}
