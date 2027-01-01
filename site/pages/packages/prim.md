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

The window of the program below is a small package of its own, for an app with no components:

{{adding prim_app}}

## The first control

Three buttons that act as one. Put this in `main.blood`, in place of what is there:

```blood file=examples/first/prim.blood name=main.blood
```

```sh typed=once
blood run
```

A window opens with Small, Medium and Large. Press Tab: a ring stands round Medium, the one that is picked. Left and Right pick another, and the ring goes with it.

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `namespace sizes` is the app's name, the one `marrow new` was given. In an app of your own, keep the line you have.
- `Msg` is what the window can be told. `Pick(u64)` is yours: the number of a size. `Prim(prim.RootMsg)` carries what `prim` tells itself, such as that Tab was pressed.
- `impl prim.Rooted for Msg` is how `prim` makes that second kind and knows it again. It is the same four lines in every app.
- `draw` gets the state, here the number that is picked, and the view `v`. `v.row("sizes", ui.Box { … }) { mut v => … }` is a row: its name, its gaps, and in the braces what is in it.
- A call of `prim` speaks of what was drawn just before it. `prim.group(mut v)` stands first in the row, and makes the row one group: one Tab stop.
- `v.button(name, words, message)` is a plain button of Blood's own `ui`.
- `prim.current(mut v)` marks the button that is picked. Tab arrives on it.
- `prim.select_on_arrows(mut v, i, names.len(), .Both, { to => Msg.Pick(to) })` has the arrows pick. The button is number `i` of three, `.Both` is the arrows across and down, and the braces make your message of the number an arrow leads to.
- `update` gets each message of yours and changes the state.
- `prim_app.run` opens the window: its title, width, height, the first state, and the two functions.

In an app with [components](/start/components) the components' own `run` does what `prim_app.run` does here, with a theme. There only the function that draws is new.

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
