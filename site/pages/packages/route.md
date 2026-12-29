---
title: route
code: route
line: Each screen of an app has an address, so it can be gone back to, saved, opened from a link and tested.
section: Every package
order: 43
---

An app of one screen does not need it. [Step 7 of the path](/start/screens) adds a second screen with it.

{{add route}}

## A small example

An app's screens, and the address of each. In your app write `route.` before the names that are not yours, as in `route.History`:

```blood file=route/README.md fence="@derive(Eq, Show)"
```

## Main parts

| Name | What it is for |
|---|---|
| [`Route`](/packages/route/all#route) | what your list of screens has to say: its address, and which one an address is |
| [`History`](/packages/route/all#history) | where the app is and where it was |
| [`Pattern`](/packages/route/all#pattern), [`pick`](/packages/route/all#pick) | reads an address such as `/notes/:id` |
| [`Search`](/packages/route/all#search) | what stands after `?` in an address |
| [`Location`](/packages/route/all#location), [`href`](/packages/route/all#href) | an address taken apart, and put together |
| [`Guard`](/packages/route/all#guard) | says who may go where |
| [`round_trips`](/packages/route/all#round-trips) | for a test: an address leads back to its screen |

## Limits

{{include route/README.md#Not here}}

{{every route}}
