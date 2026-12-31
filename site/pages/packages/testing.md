---
title: Testing
code: testing
line: Press, type and read a window in a test, with no window open.
section: Libraries
order: 26
---

[Test it](/start/tests) adds this library and writes the first tests.

{{add testing}}

## A small example

Open the app, press a button, look at what the window says:

```blood file=examples/small/small_tests.blood region=press
```

For this, say once in your tests which functions draw and change your app:

```blood file=examples/small/small_tests.blood region=app
```

## Main parts

| Name | What it is for |
|---|---|
| [`open`](/packages/testing/all#open) | starts your app in a test |
| [`open_app`](/packages/testing/all#open-app) | the same for an app made of the components, as `run` runs it |
| [`Page.click_on`](/packages/testing/all#page-click-on) | a click on a control, by what it is and its name |
| [`Page.fill`](/packages/testing/all#page-fill), [`Page.write`](/packages/testing/all#page-write) | type into a field |
| [`Page.key`](/packages/testing/all#page-key), [`Page.chord`](/packages/testing/all#page-chord), [`Page.tab`](/packages/testing/all#page-tab) | press a key |
| [`Page.get`](/packages/testing/all#page-get) | finds a control, or fails the test and says what is there |
| [`Page.advance`](/packages/testing/all#page-advance), [`Page.settle`](/packages/testing/all#page-settle) | let time pass |
| [`Page.assert_model`](/packages/testing/all#page-assert-model) | tries every control by the pointer and the keyboard |
| [`misaligned`](/packages/testing/all#misaligned) | what does not stand on one line with the rest |

## What a page does

{{include docs/TESTING.md#What a page does}}

## The interaction model

{{include docs/TESTING.md#The interaction model}}

## Limits

It opens no window: how a screen looks, and what macOS does with a key first, are not tested. It reads parts of Blood's `ui` that may change with a new Blood.

{{every testing}}
