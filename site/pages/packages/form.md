---
title: Form
code: form
line: For a form of several fields and a button. It says when each error shows.
section: Libraries
order: 22
---

In code this package is `form`. The values stay in your own struct, and what is wrong with them is a function of yours. `form` remembers the rest: what was typed in, what was left, what is being sent.

{{add form}}

## Do you need it

Yes, when a form has several fields and a button that sends them.

No, when there is one field: show its error when it is wrong, and leave it at that. No, when nothing typed can be wrong. And a search or a filter is not a form: it has nothing to send.

## A small example

Name the fields, and keep a `Form` beside the values:

```blood file=examples/small/forms.blood region=fields
```

Say what is wrong, in the order the fields are read. The check is a plain function of yours: `form.say` adds a field and why, and nothing when the why is empty. One field may ask about another, since all the values are at hand:

```blood file=examples/small/forms.blood region=wrong
```

In `update`, tell the form what happens. A submit that finds something wrong gives you the first such field, for the keyboard:

```blood file=examples/small/forms.blood region=update
```

And draw what `error` answers. Work out what is wrong once for each drawing, and never keep it:

```blood file=examples/small/forms.blood region=draw
```

That is a whole form without the components. With them, the error goes into [`labelled`](/components/field), and the keyboard to a field by the root's `give`. The form of section 58 in [examples/everything](https://github.com/wannabespace/marrowkit/tree/main/examples/everything) is written so.

## When an error shows

- Not while a field is typed in for the first time.
- Once it was changed and left. A field only passed through stays quiet.
- Everywhere, once the form was sent.
- From then on at every key, so it goes the moment the field is mended.

A checkbox, a switch or a select is finished as soon as it is chosen: call `edit`, then `leave`.

## A check that takes time

Ask when the field has rested. The answer comes back with its ticket, and one that is late, for a name that has changed since, does nothing:

```blood file=examples/small/forms.blood region=slow
```

A submit does not wait for it. The server that takes the form checks again anyway, and only its word counts.

## What the server answers

After `Go` the form is `sending`, and another press does nothing until one of these:

```blood file=examples/small/forms.blood region=answers
```

What is typed stays. The fields can be typed in while it is sent: keep a copy of what you sent if you need it afterwards.

## A list that grows

A field of a row is named by the row's own number, never by its place, so that a removed row takes only its own errors along:

```blood file=examples/small/forms.blood region=rows
```

In your check, go through the rows and note what is wrong with each. After a submit that failed, a new empty row shows its errors at once: every error does by then.

## Settings with no button

A check of a number reads it with Blood's `std.num`:

```blood file=examples/small/forms.blood region=number
```

Keep a value as soon as nothing is wrong with it. `why` is what is wrong now, `error` what to show:

```blood file=examples/small/forms.blood region=settings
```

## Main parts

| Name | What it is for |
|---|---|
| [`say`](/packages/form/all#say), [`why`](/packages/form/all#why) | write down what is wrong, and read it |
| [`edit`, `leave`](/packages/form/all#form) | what the person did |
| [`error`](/packages/form/all#form) | what to show under a field |
| [`submit`](/packages/form/all#submit) | the button: go, busy or wrong |
| [`reset`, `refuse`, `fail`](/packages/form/all#form) | what the server answered |
| [`ask`, `answer`, `asking`](/packages/form/all#form) | a check that takes time |
| [`dirty`](/packages/form/all#form) | whether to ask before a window closes |

## Limits

`dirty` means something was typed, even if it was typed back. `form` sends nothing, waits for nothing and has no rules: what is a good email or a good port, your own function says.

{{every form}}
