---
title: All components
line: Unstyled primitives for native desktop apps. The behaviour is ours, the look is yours.
section: Overview
order: 30
---

`marrow add` and a component's name bring it into your app, as a file in its `kit/` folder that is yours from then on. After that, using it is a call: each page has both. [Step by step](/start/components)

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
