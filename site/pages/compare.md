---
title: Beside other tools
line: What does the work under the kit, and what you may know it by.
section: About
order: 60
---

The kit is small because others do most of its work. This page names them, and says what is ours.

## If you know the web's tools

{{include desktop/README.md#The packages}}

## What does the web's work

{{include docs/WEB.md#What does the web's work}}

## Beside shadcn

The web kit is a shadcn registry: the same command, files you own, UI SDK underneath. What differs is the look,
that the look is one object in each file, that it runs without Tailwind, and that each component has a twin on
the desktop. A project may use both: the kit's colours, sizes and faces are under `mk-` in Tailwind and `--mk-` in CSS. Only its
utilities have short names, for the parts of the look that have no other: {{figure utilities}}. Look for those
before you name one of your own.

## Beside Solid

`rx` is a reactive core in Solid's sense, signals and memos that read what they use, with one difference that
follows from Blood: nothing runs when a signal is written. A memo or an effect runs when you call it, if
something it read has changed. The kit has no Solid components; React is first because UI SDK's React
adapter is its widest and TanStack Start's React side the most complete.

## When UI SDK changes

{{include docs/WEB.md#When UI SDK changes}}
