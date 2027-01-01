---
title: All components
line: Unstyled primitives for native desktop apps. The behaviour is ours, the look is yours.
section: Overview
order: 30
---

A component is a button, a field, a menu: something finished to put in a window. `marrow add` and its name bring it into your app, as a file in its `kit/` folder that is yours from then on. After that, using it is one call in the function that draws your window. Each component's page begins with that call.

## The smallest app

An app with one component in it. `marrow new hello --template empty` makes this `main.blood`, with your app's name where `app` and "My app" stand here, and `blood run` opens it: a window with that name in its middle.

```blood file=templates/empty.blood name=main.blood
```

- `App` is what the app remembers, its state. This one remembers nothing.
- `Msg` is what can happen in the window. `Kit { e: prim.RootMsg }` carries what the components themselves have to say, and the `impl` under it tells them how. You write both once.
- `update` changes the state when a message comes. Here there is nothing to change.
- `draw` is where components go. It gets the state `_a`, the view `v` that things are put into, the theme `t` and the components' root `_r`. A name that begins with `_` is not used yet.
- `empty_state(mut v, "hello", "My app", t, …)` is a component's call. Put another component's call in its place.
- `run` opens the window and calls `draw` and `update` from then on. `provide { Desktop }` gives it the system's windows.

[Reading Blood](/start/blood) has the signs of the language, and [Add components](/start/components) builds an app of several components step by step.

## How each is written

- **Parts.** `accordion` holds `accordion_item`s, each a trigger and its content, and a part holds whatever you draw. Where a list of words says it all, `accordion_of` takes the list.
- **It keeps its own value.** Write no field for it: read it with `r.value`, hear of it with `r.changed`. Give it a `value` and it is your app's.
- **What opens is written twice**: its trigger in the page, its content after the page, by one key.
- **A size is said once.** Controls side by side are one height: [`button_group`](/components/toolbar) takes the `size`, and what stands in it follows.

What every one takes, in this order: the view `v`, a `key` that is one among its siblings, a `name` for a screen reader, a size `w` and `h` where it has one, the root `r`, the theme `t`, options by name, and its block.

## Which to use

| To say | Use |
|---|---|
| what is wrong with one field | [`labelled`](/components/field#labelled)'s error |
| that something happened, no answer needed | a [toast](/components/toaster) |
| that what comes next cannot be undone | [`confirm`](/components/dialog#confirm) |
| what an icon button does | a [tooltip](/components/popover#tooltip) and its label |
| one of a few | a [segmented control](/components/segmented) or a [radio group](/components/radio-group), or a [select](/components/select) where there is no room |
| what waits over the page | a [dialog](/components/dialog); there is no drawer |

## Buttons

{{components Buttons}}

## Fields

{{components Fields}}

## Lists and tables

{{components Lists and tables}}

## Popups

{{components Popups}}

## Layout

{{components Layout}}

## Messages

{{components Messages}}

## Foundations

Not components: what they are all made with.

{{components Foundations}}
