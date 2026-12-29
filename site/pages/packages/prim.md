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

{{include prim/README.md#Connecting it: one value and three calls}}

## Main parts

| Name | What it is for |
|---|---|
| [`Root`](/packages/prim/all#root) | what an app keeps: focus, the ring, tooltips, toasts |
| [`Popup`](/packages/prim/all#popup), [`layers`](/packages/prim/all#layers) | what opens over the page, and what closes it |
| [`group`](/packages/prim/all#group), [`picks`](/packages/prim/all#picks) | several controls on one Tab stop, with the arrows inside |
| [`Menu`](/packages/prim/all#menu), [`Context`](/packages/prim/all#context) | a menu under a button, or at the pointer |
| [`Listing`](/packages/prim/all#listing), [`Table`](/packages/prim/all#table) | rows to choose from |
| [`Finder`](/packages/prim/all#finder), [`Typeahead`](/packages/prim/all#typeahead) | a list narrowed or found by typing |
| [`Selection`](/packages/prim/all#selection) | text selected across rows |
| [`Number`](/packages/prim/all#number), [`Slider`](/packages/prim/all#slider), [`Steps`](/packages/prim/all#steps) | a value changed in steps |
| [`Tiles`](/packages/prim/all#tiles), [`Dock`](/packages/prim/all#dock) | tabs and panes that are dragged: [how](/components/dock) |
| [`Sprung`](/packages/prim/all#sprung) | a value that moves on a spring |

## Limits

{{include prim/README.md#Limits}}

{{every prim}}
