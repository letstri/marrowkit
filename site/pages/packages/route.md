---
title: Screens and Back
code: route
line: Each screen of an app has an address, so it can be gone back to, saved, opened from a link and tested.
section: For your app
order: 41
---

In code this package is `route`. An app of one screen does not need it. [A second screen](/start/screens) adds a second screen with it.

{{add route}}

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
| [`Route`](/packages/route/all#route) | what your list of screens has to say: its address, and which one an address is |
| [`History`](/packages/route/all#history) | where the app is and where it was |
| [`Pattern`](/packages/route/all#pattern) | reads an address such as `/notes/:id` |
| [`Search`](/packages/route/all#search) | what stands after `?` in an address |
| [`Location`](/packages/route/all#location), [`href`](/packages/route/all#href) | an address taken apart, and put together |
| [`Guard`](/packages/route/all#guard) | says who may go where |
| [`round_trips`](/packages/route/all#round-trips) | for a test: an address leads back to its screen |

## Rules worth knowing

{{include docs/ROUTE.md#Rules worth knowing}}

## Limits

{{include docs/ROUTE.md#Not here}}

{{every route}}
