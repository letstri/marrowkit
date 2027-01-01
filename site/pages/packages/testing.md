---
title: Testing
code: testing
line: Press, type and read a window in a test, with no window open.
section: Libraries
order: 26
---

After each change somebody has to press the buttons again to see that they still work. `testing` does it for you: a test presses, types and reads what the window says, as a person would, and no window opens.

{{add testing}}

## The first test

A window with a number and a button, and a test that presses the button. Put this in a new file beside `main.blood`, named `counter_tests.blood`:

```blood file=examples/first/testing.blood name=counter_tests.blood
```

```sh typed=once
blood test
```

No window opens. The last line it prints says how it went:

```text typed=tree
ok listed=0 picked=1 executed=1 passed=1 failed=0 skipped=0 refused=0
```

Change `"Count 1"` to `"Count 2"` and run it again: the test fails, and says at which line.

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `namespace counter` is the app's name, the one `marrow new` was given. In an app of your own, keep the line you have.
- `struct Counter { n: u64 = 0 }` is the window's state: a number that begins at 0. `Counter {}` makes one.
- `impl ui.App<bool> for Counter` says how `Counter` is a window: `draw` shows it, and `on` changes it when a message comes. `bool` is the kind of message, the smallest there is: the button sends `true`.
- `v` is the view: what the window shows is put into it. `v.col(…) { mut v => … }` puts what is in its braces one under another, `v.label` is words, and `v.button("add", "Add", true)` is a button: its name among what stands beside it, its words, and the message a press sends.
- `_msg` and `_c` begin with `_` because `on` does not use them: any message adds one.
- `test "Add counts" { … }` is a test. `blood test` runs every test of the app.
- `testing.open(Counter {}, 320.0, 200.0)` draws the window in memory, 320 points wide and 200 tall, and gives you a page of it.
- `page.click_on(.Button, "Add")` presses the button named Add. A control is found by what it is and by its name, as a person finds it.
- `assert` stops the test unless what follows is true. `testing.shows(page.scene, "Count 1")` is whether the window says those words.

## Test your own app

Your app has a `draw` and an `update` already. Say once, in a file of tests, that they are its window:

```blood file=examples/small/small_tests.blood region=app
```

Then a test opens your own state:

```blood file=examples/small/small_tests.blood region=press
```

An app made of the components is opened with `testing.open_app` in place of `testing.open`: [Test it](/start/tests) writes those tests, step by step.

## Type, and press keys

`fill` finds a field by its name and types into it. `key` presses a key. `page.app.state` is your state, to read whenever the window does not say it:

```blood file=examples/small/small_tests.blood region=typing
```

## Every control at once

One line walks the window as a person with a keyboard and a pointer, and fails with a line for each thing that is not as people expect: a control Tab does not reach, a press that leaves a ring.

```blood file=examples/small/small_tests.blood region=model
```

## All a page does

Each line is one thing a test can do, or read. `p` is the page.

{{include docs/TESTING.md#What a page does}}

## Going further

### What a page runs, and how it finds

{{include docs/TESTING.md#What a page runs, and how it finds}}

### The interaction model

{{include docs/TESTING.md#The interaction model}}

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

## Limits

It opens no window: how a screen looks, and what macOS does with a key first, are not tested. It reads parts of Blood's `ui` that may change with a new Blood.

{{every testing}}
