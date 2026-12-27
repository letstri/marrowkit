---
title: How one source becomes two apps
line: A core, its screens, and a shell for each platform; what is compiled, what is translated, and what is refused.
section: One source
---

> Draft. A fence that names a file is filled by the build from that file (PLAN.md, section 7); the
> line in italics under it says what it will show. Nothing here is typed code.

# How one source becomes two apps

An app in MarrowKit is three kinds of file. Two are written once. The third is written for each
platform and is small.

| File | Holds | Desktop | Web |
|---|---|---|---|
| `core.blood` | State, messages, effects, view models | compiled | compiled to WebAssembly; its types written as TypeScript |
| `screens.blood` | Functions from a view model to kit components | compiled | translated to TSX |
| shell | Window or router, storage, network | Blood | TypeScript |

The desktop compiles the first two as they are: Blood draws its own window. The web cannot use
that window and should not: a page drawn on a canvas has no links, no text to select and nothing
for a server to render. So for the web the kit's compiler, `marrow`, turns the same two files into
what a web developer would have written by hand: a typed core and React components on real
elements.

This page follows the tasks example, which is in the repository and runs on the home page.

## The core

The core is the app with no interface. It has the state, a `Msg` for everything that can happen,
an `update` that takes a message and changes the state, an `Effect` for what the shell must do
(keep the tasks, show a toast), and a view model for each screen.

```blood file=examples/tasks/core/core.blood region=Msg
```
*the example's messages*

```blood file=examples/tasks/core/core.blood region=ListVm
```
*what the list screen is given: its rows, the draft, how many are left, whether Add can be pressed*

A view model is the point of the whole design. Everything a screen shows is a field worked out
here: `can_add` is a field, not a test in the screen. The core has no `ui` in it, so it runs in a
test, in a window and in a browser unchanged.

## The screens

A screen is a function from its view model to calls of the kit's components.

```blood file=examples/tasks/app/screens.blood region=list_screen
```
*the list screen, whole*

One rule makes this file shareable: **a screen computes nothing.** It lays out rows and columns,
calls the kit's components, repeats over a list, chooses with `if`, reads a field, compares two
values, puts a field into a line of text, asks whether a list is empty, and puts a message on a
control. That is the whole of it. No `let`, no arithmetic, no other method, no `match`. Whatever
needs working out becomes a field of the view model, where it is tested once and is the same on
every platform.

## On the desktop

Nothing happens to these files. The desktop shell opens a window, keeps the tasks in a file,
connects the router and `prim`'s root, and calls the screen for the current route.

```blood file=examples/tasks/app/shell.blood region=draw
```
*the shell's draw: the route picks the screen*

## On the web

The web app's Vite config names the core, the screens, the contract and the routes file once:

```ts file=examples/tasks/web/vite.config.ts region=marrow
```
*the `marrow({ .. })` plugin, six lines*

The plugin runs `marrow web` as the dev server starts, again each time a source is saved, and
before a build. What `marrow` refuses stops a build; in development it is shown over the last page
that was right. It writes four files into the app's source:

**`marrow/types.ts`**: every type that leaves the core, as TypeScript. A message is a union, a
view model an object type.

```ts file=examples/tasks/web/src/marrow/types.ts region=Msg
```
*the same messages as TypeScript*

**`marrow/core.wasm`** and **`marrow/core.ts`**: the core itself, compiled, and a typed binding to
it: `send` a message, read a view model, hear an effect. In the example the module is {{figure core.wasm.gzip}} gzipped and has no
imports.

**`screens/screens.tsx`**: the screens, as React. Each kit call became the kit's web component,
each message a handler, each `Go` a link with a real address.

```tsx file=examples/tasks/web/src/screens/screens.tsx region=ListScreen
```
*the list screen as `marrow` wrote it*

The file is meant to be read. It is formatted as a person would format it, it imports the same
components you would import, and its first line says what it was made from.

The web shell is the part you write: the router's route files, which read a view model and render
its screen, and the effects (storage, a toast).

```tsx file=examples/tasks/web/src/routes/{-$show}.tsx
```
*a route file: a view model in, a screen out*

## What ties the two kits together

Two small files.

**The contract** says what each of the kit's Blood functions is on the web: which component, and
what each parameter becomes.

```text file=web/contract.marrow region=Button
```
*the Button's lines*

`label as children` is what stands between the tags; `kind as variant: enum` is a prop whose value
is the variant's name in lower case; `msg as onClick: press` is a handler, and no handler means
disabled; `symbol as nothing` says the web has nothing like it, so a shared screen must leave it
empty. `marrow check-contract` reads both kits and fails the gate when a line no longer matches
either.

**The routes file** is the app's: it gives each screen of the core an address.

```text file=examples/tasks/web/routes.marrow
```
*two routes and the title*

From it `marrow` knows that a message that goes to a screen is a link, and writes one.

## What is refused

`marrow` guesses nothing. Code a screen may not hold is an error with its file, its line and what
to write instead, and when anything is refused nothing is written at all.

```text file=compiler/view_tests.blood region=refuses_arithmetic
```
*a refusal as it is printed, from the test that asserts it*

The cure is always one of three: a field in the view model, a line in the contract, or a screen
written for each platform. [The subset](/compiler/subset) lists what a shared screen can say. Today
it cannot say a choice of several (a radio group, a select), a value that may be missing, a box's
own width, plain text outside a component, or `match`.
[Every error](/compiler/errors) has its cause and its cure.

## When a screen cannot be shared

Some screens should not be: a chart on a canvas, an editor, anything dragged. Write that screen
twice on purpose, once in Blood and once in TSX, both taking the same view model, whose type is
still generated. `marrow` never sees it. A kit component with no web counterpart gets a line in
the routes file naming the component your web app supplies. [Escapes](/escapes).

## What it costs

Measured on the tasks example.

| | |
|---|---|
| Shared with the desktop | {{figure shared.lines}} lines: the core and the screens |
| Written by hand for the web | {{figure web.hand.lines}} lines |
| Written by hand for the desktop | {{figure desktop.hand.lines}} lines |
| What `/` loads, gzipped | {{figure web.html.gzip}} of HTML, {{figure web.css.gzip}} of CSS, {{figure web.js.gzip}} of JavaScript, {{figure core.wasm.gzip}} of wasm |
| The compiler | {{figure compiler.lines}} lines of Blood without its tests |

## What is not there

- **Mobile.** Blood has hosts for iOS and Android. Nothing in the kit was run on them.
- **Pixels compared.** The two apps share tokens and are close. They have not been compared pixel
  by pixel, and the component pages show where they differ.

Next: [the core](/core).

<!--
Notes for the implementer, not for the page.
- {{figure name}} is a number the build measures and prints (PLAN.md, section 7). What they were
  when this was drafted, each checked against a build on this branch: shared 223 lines (core 173,
  screens 50); / loads 2.2 KB of HTML, 10.0 KB of CSS, 164 KB of JavaScript and 40.8 KB of wasm,
  gzipped. The web's hand-written lines were given to me as 203 and I did not count them the same
  way; the desktop's and the compiler's I did not count. Let the build say all of them.
- Run by me on this branch: `blood build compiler`; `marrow web` on the example; the example's own
  `vite build` after the merge (3 pages prerendered).
- The region `refuses_arithmetic` is a name for the test that asserts the refusal "a screen works
  nothing out, and + does"; find its real name.
-->
