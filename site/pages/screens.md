---
title: Screens
line: Functions from a view model to kit components, and what one may say.
section: One source
order: 12
---

A screen takes the view, its view model and the theme, and calls the kit. This is the whole list
screen of the example, which is the file in the middle of the [home page](/):

```blood file=examples/tasks/app/screens.blood region=list_screen
```

## A screen computes nothing

It reads fields, compares them, repeats over a list and puts messages on controls. A count, a filter, a
label that depends on two things: each is a field of the view model. That is what makes the same file
read the same on every platform, and it is why the compiler can stay small.

## Layout

`v.col` and `v.row` with a gap of the kit's own spacing, `v.spacer` to push what follows to the end.
On the web they are `Col`, `Row` and `Spacer`, and the same gap is the same number. A list whose rows
each have an id of their own (`v.row_at("task", row.id, ..)`) becomes a real list, with a key on each
row.

## Controls

A control takes its message as an option: `.Some(msg)` acts, `.None` is disabled. A field takes a
function from what is typed to a message, and may bind Enter. A message that goes to a screen makes the
control a link on the web, with the address from the [routes file](/one-source).

## Names

Every control has a name a screen reader can say. Where the word on it is not enough, there is a
function that takes one: `button_named(.., "Open", "Open ${row.title}", ..)`. `marrow` refuses a control
with no name.

## What it may hold

[The subset](/compiler/subset) is the whole list, with what is not in it yet. Anything else is an error
with its line and its cure, before anything is written.
