---
title: Checking what comes in
code: valid
line: Rules for a value from outside. It comes back typed, or with the reason it is wrong.
section: For your app
order: 46.5
---

In code this package is `valid`. It works in any Blood program: a server, a command line, an app. A rule is a function: it gives the value, or fails with why.

{{add valid}}

## Do you need it

Yes, when a person types something, or when a file, an argument or an answer may be wrong, and somebody has to be told what is.

No, for what the type says already. JSON is read by Blood's own `std.json`, which refuses a wrong type and a missing field by itself.

## A form

Your struct is the schema. Read each field with a rule, and note what is wrong under your own name for it:

```blood file=examples/small/forms.blood region=wrong
```

`take` gives the value, or what stands after the rule. So all that is wrong is found at once, and the values to send come from the same function. [Forms](/packages/form) says when each reason shows.

## A settings file with defaults

What is left out has the struct's own default. What is wrong gets it too, and is told:

```blood file=examples/small/rules.blood region=settings
```

A number that is one already is read by `within`; one typed as text, by `whole` or `real`.

## A command's arguments

There is no window here, and the names are those a person typed:

```blood file=examples/small/rules.blood region=command
```

## A rule of your own

It is a function that begins with one of these rules and ends with your own words:

```blood file=examples/small/rules.blood region=own
```

With `?` the first reason ends it. With `??` you give a value to use in its place: `valid.whole(text, 1, 9) ?? 1`.

## Your own words, and another language

A reason is a code, `Why`, and `words` says it in English. Answer the ones you say differently, and leave the rest:

```blood file=examples/small/rules.blood region=words
```

Then call it where `words` stood. Without the last line Blood makes you answer every reason there is.

## Use your own validator instead

Nothing asks for `valid`. A form takes a plain list, a field and why, from any function that makes one:

```blood file=examples/small/rules.blood region=by_hand
```

And `take` gathers any rule that fails, whatever it fails with: another library's reasons are kept as they are.

## Main parts

| Name | What it is for |
|---|---|
| [`text`](/packages/valid/all#text) | text of a length, trimmed, with no control characters |
| [`whole`](/packages/valid/all#whole), [`real`](/packages/valid/all#real) | a number typed as text |
| [`within`](/packages/valid/all#within) | a number, a length or a count |
| [`one_of`](/packages/valid/all#one-of) | a choice |
| [`is_alphanumeric`](/packages/valid/all#is-alphanumeric) | letters, digits and the marks you name |
| [`take`](/packages/valid/all#take) | the value, with the reason noted |
| [`Why`](/packages/valid/all#why), [`words`](/packages/valid/all#words), [`in_words`](/packages/valid/all#in-words) | the reason, and how it is said |

## Limits

`text` needs something unless `least` is 0, and takes off the spaces round it unless `trim` is false: say that for a password. There is no rule for an email or an address: each app means something else by one, and a rule of your own is short.

{{every valid}}
