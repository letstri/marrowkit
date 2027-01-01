---
title: Prim
code: prim
line: How the controls of a window act: where the keyboard is, what Escape closes, what the arrows do. It draws nothing.
section: Foundations
order: 33
---

A control you draw yourself has to act as people expect: Tab reaches it, the arrows move inside it, Escape closes what it opened. `prim` is that behaviour, and no look at all.

The components are made on it, so an app that has them has it. Most apps call no more of it than [Keyboard and focus](/start/keyboard) does. You need the rest for a control you draw yourself.

{{add prim}}

## The first control

`prim` works in a window whose loop shows it every frame. The components' `run` is such a loop, so begin in an app that has a component: [Add components](/start/components) makes one.

There, this function draws three plain buttons that act as one control. Put it in `app.blood`:

```blood file=examples/small/sizes.blood region=sizes
```

`Size.Pick { i }` is what a press sends. In your app it is one more line of your own `Msg`, and `ui.View<Size>` is `ui.View<Msg>`:

```blood file=examples/small/sizes.blood region=Size
```

Call the function from your `draw`, as `sizes(a.size, mut v)`, and let `update` keep the number a press sends. Then `blood run`. Tab stops at the three buttons once, on the one that is picked. Left and Right pick another. A second Tab leaves all three.

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `v` is the view: what the window shows is put into it. `mut v` means the function may change it.
- `v.row("sizes", ui.Box { gap: 8.0 }) { mut v => … }` is a row. `"sizes"` is its name among what stands beside it, `ui.Box` its gaps and size, and the braces hold what is in the row.
- A call of `prim` speaks of what was drawn just before it. `prim.group(mut v)` stands first in the row, and says that the row is one group: one Tab stop.
- `for i in 0..names.len()` counts from 0 to 2. `v.button(name, words, message)` is a plain button of Blood's own `ui`.
- `prim.current(mut v)` marks the button that is picked. Tab arrives on it.
- `prim.select_on_arrows(mut v, i, names.len(), .Both, { to => Size.Pick { i: to } })` has the arrows pick. The button is number `i` of three, `.Both` is the arrows across and down, and the braces make your message of the number an arrow leads to.

## Groups: one Tab stop, arrows inside

{{include docs/PRIM.md#Groups: one Tab stop, arrows inside}}

## Scrolling and screens

{{include docs/PRIM.md#Scrolling and screens}}

## Going further

### Values

{{include docs/PRIM.md#Values}}

### Connecting it

{{include docs/PRIM.md#Connecting it: one value and three calls}}

### Right to left

{{include docs/PRIM.md#Right to left}}

## Main parts

| Name | What it is for |
|---|---|
| [`Root`](/packages/prim/all#root) | what an app keeps: focus, the ring, tooltips, toasts |
| [`group`](/packages/prim/all#group), [`current`](/packages/prim/all#current) | several controls on one Tab stop, with the arrows inside |
| [`Entry`](/packages/prim/all#entry) | a row of a menu, a select or a context menu |
| [`Listing`](/packages/prim/all#listing), [`Table`](/packages/prim/all#table) | rows to choose from |
| [`Combo`](/packages/prim/all#combo), [`Command`](/packages/prim/all#command) | a list narrowed by typing |
| [`Number`](/packages/prim/all#number), [`Slider`](/packages/prim/all#slider), [`Steps`](/packages/prim/all#steps) | a value changed in steps |
| [`Tiles`](/packages/prim/all#tiles), [`Dock`](/packages/prim/all#dock) | tabs and panes that are dragged: [how](/components/dock) |
| [`screen`](/packages/prim/all#screen), [`heading`](/packages/prim/all#heading) | where the keyboard goes when the screen changes |

## Limits

{{include docs/PRIM.md#Limits}}

{{every prim}}
