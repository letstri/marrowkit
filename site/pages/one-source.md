---
title: How one source becomes two apps
line: A core, its screens, and a shell for each platform; what is compiled, what is translated, and what is refused.
section: One source
order: 10
---

An app in MarrowKit is three kinds of file. Two are written once. The third is written for each
platform and is small.

| File | Holds | Desktop | Web |
|---|---|---|---|
| `core.blood` | State, messages, effects, view models | compiled | compiled to WebAssembly; its types written as TypeScript |
| `screens.blood` | Functions from a view model to kit components | compiled | translated to TSX |
| shell | Window or router, storage, network | Blood | TypeScript |

The desktop compiles the first two as they are: Blood draws its own window. The web cannot use that
window and should not: a page drawn on a canvas has no links, no text to select and nothing for a
server to render. So for the web the kit's compiler, `marrow`, turns the same two files into what a
web developer would have written by hand: a typed core and React components on real elements.

This page follows the tasks example, which is in the repository and runs on the [home page](/).

## The core

The core is the app with no interface: its state, a message for everything that can happen, an
`update` that takes a message and changes the state, an effect for what the shell must do, and a view
model for each screen.

```blood file=examples/tasks/core/core.blood region=Msg
```

```blood file=examples/tasks/core/core.blood region=ListVm
```

Everything a screen shows is a field worked out here: `can_add` is a field, not a test in the screen.
The core has no `ui` in it, so it runs in a test, in a window and in a browser unchanged.

## The screens

A screen is a function from its view model to calls of the kit's components.

```blood file=examples/tasks/app/screens.blood region=one_screen
```

One rule makes this file shareable: **a screen computes nothing.** It lays out rows and columns, calls
components, repeats over a list, chooses with `if`, reads fields, compares two values, puts a field
into a line of text, and puts a message on a control. Whatever needs working out becomes a field of
the view model, where it is tested once and is the same on every platform.

## On the desktop

Nothing happens to these files. The desktop shell opens a window, keeps the tasks in a file, connects
the router and `prim`'s root, and calls the screen for the current route.

## On the web

The plugin in the web app's Vite config runs `marrow` as the dev server starts, each time a source is
saved, and before a build. It writes four files into the app's source.

`marrow/types.ts` has every type that leaves the core:

```ts file=examples/tasks/web/src/marrow/types.ts region=Msg
```

`marrow/core.wasm` and `marrow/core.ts` are the core itself, compiled, and a typed binding to it: send a
message, read a view model, hear an effect. In the example the module is {{figure core.wasm.gzip}}
gzipped. `screens/screens.tsx` has the screens. Each kit call became the kit's web component, each
message a handler, each `Go` a link with a real address:

```tsx file=examples/tasks/web/src/screens/screens.tsx region=OneScreen
```

The file is meant to be read. It is formatted as a person would format it, it imports the same
components you would import, and its first line says what it was made from.

## What ties the two kits together

Two small files. **The contract** says what each of the kit's Blood functions is on the web: which
component, and what each parameter becomes.

```text file=web/contract.marrow line="Button  @" to="button("
```

[The contract](/compiler/contract) reads it out. **The routes file** is the app's: it gives each screen
of the core an address, and from it `marrow` knows that a message that goes to a screen is a link.

## What is refused

`marrow` guesses nothing. Code a screen may not hold is an error with its file, its line and what to
write instead, and when anything is refused nothing is written at all. The cure is one of three: a
field in the view model, a line in the contract, or a [screen written for each platform](/escapes).
[The subset](/compiler/subset) lists what a shared screen can say, and [every error](/compiler/errors)
has its cause and its cure.

## What it costs

Measured on the tasks example as these pages were built.

| | |
|---|---|
| Shared with the desktop | {{figure shared.lines}} lines: the core and the screens |
| Written by hand for the web | {{figure web.hand.lines}} lines |
| Written by hand for the desktop | {{figure desktop.hand.lines}} lines |
| What the first page loads, gzipped | {{figure web.html.gzip}} of HTML, {{figure web.css.gzip}} of CSS, {{figure web.js.gzip}} of JavaScript, {{figure core.wasm.gzip}} of WebAssembly |
| The compiler | {{figure compiler.lines}} lines of Blood without its tests |

## What is not there

- **Mobile.** Blood has hosts for iOS and Android. Nothing in the kit was run on them.
- **Pixels compared.** The two apps share tokens and are close. They have not been compared pixel by
  pixel; each component's page shows the two side by side.
