---
title: Form
code: form
line: For a form of several fields and a button. It says when each error shows.
section: Libraries
order: 22
---

An error that shows at the first key typed is a nuisance, and one that shows too late is missed. `form` remembers what a person typed in, left and sent, and says for each field whether its error shows now.

It is for a form of several fields and a button that sends them. One field alone, a form where nothing typed can be wrong, and a search or a filter do not need it.

{{add form}}

## The first field

An email, with no window yet. Put this in `main.blood`, in place of what is there:

```blood file=examples/first/form.blood name=main.blood
```

```sh typed=once
blood run
```

The email is wrong all along. It is said only once the field is left:

```text typed=tree
while it is typed: []
once it is left:   [An email has an @ in it.]
```

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `namespace join` is the app's name, the one `blood new` was given. In an app of your own, keep the line you have.
- `wrong` is a function of yours. It gets what is typed and returns all that is wrong with it. `form` never checks a value itself.
- `Vec<(str, str)>` is a list of pairs: a field's name, and why it is wrong. `[]` is an empty list.
- `form.Form<str> {}` makes a new form whose fields are named by texts. It holds no values, only what happened to each field.
- `join.edit("email")` says that the field was typed in. `join.leave("email")` says that the keyboard left it.
- `join.error("email", wrong(email))` is what to show under the field now: the reason, or an empty text.
- `needs { std.sys.Stdio }` says that `main` prints. `fails { std.sys.IoError }` says that printing can fail, and `?` passes such a failure on.

## When an error shows

- Not while a field is typed in for the first time.
- Once it was changed and left. A field only passed through stays quiet.
- Everywhere, once the form was sent.
- From then on at every key, so it goes the moment the field is mended.

A checkbox, a switch or a select is finished as soon as it is chosen: call `edit`, then `leave`.

## Several fields

A name typed wrong as a text, `"emial"`, is found only when the app runs. So name the fields in an enum, and keep the values and the form together in a struct:

```blood file=examples/small/forms.blood region=fields
```

`@derive(Copy, Eq, Show)` has Blood write how a `Field` is copied, compared and printed. `name: str = ""` is a field of the struct with the value it begins with, so `Join {}` is an empty form.

`wrong` now goes through the fields in the order they are read. `form.say` adds a field and why, and adds nothing when the why is empty. One field may ask about another, since all the values are at hand:

```blood file=examples/small/forms.blood region=wrong
```

`mut w` lets `form.say` change the list. Without `mut` a function can only read what it is given.

## A button that sends

`submit` answers one of three things. `match` takes each in turn:

```blood file=examples/small/forms.blood region=send
```

After `.Go` the form is `sending`, and another press answers `.Busy` until the server has answered.

## In a window

A window is made of what can happen in it, a function that changes the state and one that draws it: [State and messages](/start/state). What can happen in this form: a field is typed in, the keyboard leaves one, the button is pressed. The last four come back later, from a server:

```blood file=examples/small/forms.blood region=messages
```

In `update`, tell the form what happens. These are the arms of the `match` over those messages:

```blood file=examples/small/forms.blood region=update
```

A submit that finds something wrong gives you the first such field, and `c.focus` puts the keyboard there. `field_at` is this example's own function: it says where in the window a field is.

And draw what `error` answers. Work out what is wrong once for each drawing, and never keep it:

```blood file=examples/small/forms.blood region=draw
```

`v.field` is a field of Blood's own `ui`, and the braces after it make the message of what was typed. `prim.on_leave`, of [prim](/packages/prim), sends a message when the keyboard leaves the field.

That is a whole form without the components. With them, the error goes into [`labelled`](/components/field), and the keyboard to a field by the root's `give`. The form of section 58 in [examples/everything](https://github.com/wannabespace/marrowkit/tree/main/examples/everything) is written so.

## What the server answers

While the form is `sending`, a press does nothing until one of these:

```blood file=examples/small/forms.blood region=answers
```

What is typed stays. The fields can be typed in while it is sent: keep a copy of what you sent if you need it afterwards.

## Going further

### A check that takes time

Whether a name is taken, only a server knows. Ask when the field has rested. The answer comes back with its ticket, and one that is late, for a name that has changed since, does nothing:

```blood file=examples/small/forms.blood region=slow
```

A submit does not wait for it. The server that takes the form checks again anyway, and only its word counts.

### A list that grows

A field of a row is named by the row's own number, never by its place, so that a removed row takes only its own errors along:

```blood file=examples/small/forms.blood region=rows
```

In your check, go through the rows and note what is wrong with each. After a submit that failed, a new empty row shows its errors at once: every error does by then.

### Settings with no button

A check of a number reads it with Blood's `std.num`. `()` is the name of the only field, where a form has one:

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
