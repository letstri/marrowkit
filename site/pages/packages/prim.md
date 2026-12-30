---
title: How controls behave
code: prim
line: How the controls of a window act: where the keyboard is, what Escape closes, what the arrows do. It draws nothing.
section: For your app
order: 40
---

In code this package is `prim`. The components are made on it, so an app that has them has it: [Add components](/start/components). Most apps call no more of it than [Keyboard and focus](/start/keyboard) does.
You need the rest for a control you draw yourself.

{{add prim}}

## A small example

Three buttons in one group: Tab stops at them once, and the arrows go from one to the next.

```blood file=examples/small/sizes.blood region=sizes
```

## Connecting it

{{include docs/PRIM.md#Connecting it: one value and three calls}}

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

## Groups: one Tab stop, arrows inside

{{include docs/PRIM.md#Groups: one Tab stop, arrows inside}}

## Scrolling and screens

{{include docs/PRIM.md#Scrolling and screens}}

## Values

{{include docs/PRIM.md#Values}}

## Right to left

{{include docs/PRIM.md#Right to left}}

## Limits

{{include docs/PRIM.md#Limits}}

{{every prim}}
