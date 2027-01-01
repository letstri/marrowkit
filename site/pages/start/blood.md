---
title: Reading Blood
line: What you need of the language to read these pages, each with the nearest thing in TypeScript, Swift or Rust.
section: Start
order: 2.5
---

Apps here are written in Blood. You do not have to learn it first: this page has the signs the documentation uses, a few lines each. Every example is compiled. `blood guide` in a terminal has the whole language.

## A file

A file begins with `namespace` and the app's name. Nothing is imported: a library is called by its name, as `router.History`. `//` begins a comment, and `///` one that says what the next thing is. `pub` before a thing lets other packages use it.

## Values and texts

```blood file=examples/first/reading.blood region=values
```

- `fn greeting() -> str` is a function that takes nothing and returns a text. What it takes stands in the parentheses, as `name: str`.
- `let` makes a value, and it can be changed afterwards: TypeScript's `let`, Swift's `var`.
- A type stands after a colon, and is left out where Blood can tell. `u64` is a whole number, `i64` one that may be negative, `f64` one with a fraction, `bool` true or false, `str` a text.
- `"$name"` puts a value into a text, and `"${count + 1}"` anything longer: a template literal.
- The last line of a function is what it returns, as in Rust. `return` leaves earlier.

## A struct

```blood file=examples/first/reading.blood region=struct
```

A struct is values under names, as an object type in TypeScript. A field may say what it begins with, so `Note { title: "Buy milk" }` leaves `done` out, and `Note {}` would do where every field has a beginning.

## An enum and `match`

```blood file=examples/first/reading.blood region=enum
```

- An enum is one of several things, and each may carry values: Swift's enum with associated values, Rust's enum, a tagged union in TypeScript.
- One is written `Msg.Add`, or `.Add` where Blood knows the type already.
- `match` takes each in turn, as `switch` does, and names what it carries. Blood refuses a `match` that leaves one out.

## Something or nothing

```blood file=examples/first/reading.blood region=option
```

- `Option<str>` is a text or nothing: `.Some(text)` or `.None`. It is Swift's `String?`, and `string | undefined` in TypeScript.
- `if x is .Some(found)` is true when there is something, and names it `found`.
- `??` takes what stands after it when there is nothing, as in TypeScript and Swift.

```blood file=examples/first/reading.blood region=question
```

`?` after a value that may be nothing ends the function with `.None` when it is. Otherwise it is the value itself.

## What can fail

```blood file=examples/first/reading.blood region=result
```

`Result<u64, str>` is an answer or why there is none: `.Ok(number)` or `.Err(reason)`, as in Rust and Swift.

```blood file=examples/first/reading.blood region=fails
```

`fails { … }` says what a function may fail with, where other languages throw. `?` passes a failure on to whoever called, and `??` takes another value in its place.

## `mut` and `move`

```blood file=examples/first/reading.blood region=mut
```

A function may only read what it is given. `mut` lets it change the value, and is written again where it is called, so you see there what may change: Swift's `inout` and `&`. `move` hands the value over for good.

## A function in braces

```blood file=examples/first/reading.blood region=closure
```

`{ n => n.len() > 8 }` is a function with no name: what it gets, an arrow, what it returns. It is `(n) => n.length > 8` in TypeScript. Handed to a call as its last argument, it stands after the parentheses, as a trailing closure in Swift. `{ mut v => … }` gets a value it may change, and `{ move job => … }` one it keeps.

## Options by name

```blood file=examples/first/reading.blood region=labels
```

A function that takes a struct last can be given its fields by name, after the other arguments: `hello("Ada", loud: true)`. What is left out keeps its beginning. Most options of the components are written so.

## What a function may touch

```blood file=examples/first/reading.blood region=needs
```

`needs { … }` says what of the computer a function uses: its files, its network, its clock, a window. Nothing else is in its reach. `provide { … } { … }` is where `main` hands those out: `std.sys.Host` is the computer as it is. A test provides a stand-in, which is why the examples can be tested with no network.

## What Blood writes for you

```blood file=examples/first/reading.blood region=derive
```

`@derive` has Blood write the plain things for a type: `Copy` to copy it freely, `Eq` to compare with `==`, `Show` to put it in a text. It is Rust's `#[derive]`.

```blood file=examples/first/reading.blood region=impl
```

A `trait` is a list of functions a type may offer: a protocol in Swift, an interface in TypeScript. `impl Named for Screen` writes them for one type. A library asks for a trait when it needs something of your types.

`History<Screen>` and `Vec<str>` are types made for another type, as `Array<string>` is.

## Loops and numbers

```blood file=examples/first/reading.blood region=loops
```

`0..n` counts from 0 up to `n`, without `n`. `[… for n in notes]` makes a list from a list, as `map` does. The length of a list is `notes.len()`.

```blood file=examples/first/reading.blood region=numbers
```

One kind of number never turns into another by itself: `n.to_f64()` says so.

## A test

```blood file=examples/first/reading.blood region=test
```

A test stands in any file. `assert` stops it unless what follows is true, and `blood test` runs them all.

`let _ =` throws away what a call answers, where nobody needs it.
