---
title: probe
code: probe
line: Press, type and read a window in a test, with no window open.
section: Every package
order: 45
---

[Step 8 of the path](/start/tests) adds it and writes the first tests.

{{add probe}}

## A small example

{{include probe/README.md#A test}}

## Main parts

| Name | What it is for |
|---|---|
| [`open`](/packages/probe/all#open) | starts your app in a test |
| [`Page.click_on`](/packages/probe/all#page-click-on) | a click on a control, by what it is and its name |
| [`Page.fill`](/packages/probe/all#page-fill), [`Page.write`](/packages/probe/all#page-write) | type into a field |
| [`Page.key`](/packages/probe/all#page-key), [`Page.chord`](/packages/probe/all#page-chord), [`Page.tab`](/packages/probe/all#page-tab) | press a key |
| [`Page.get`](/packages/probe/all#page-get) | finds a control, or fails the test and says what is there |
| [`Page.advance`](/packages/probe/all#page-advance), [`Page.settle`](/packages/probe/all#page-settle) | let time pass |
| [`Page.assert_model`](/packages/probe/all#page-assert-model) | tries every control by the pointer and the keyboard |
| [`contrast`](/packages/probe/all#contrast) | whether words read on their background |

## Limits

It opens no window: how a screen looks, and what macOS does with a key first, are not tested. It reads parts of Blood's `ui` that may change with a new Blood.

{{every probe}}
