# marrow: the translator

A command-line tool written in Blood that reads Blood source and writes what another platform needs.
It is small because it translates only what is declarative. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

The prototype is 964 lines of Blood (lexer 116, tokens 161, types 89, screens 556, main 42), a
468 KB binary, and translated the example in one pass. Its screens translator compiled on the
fourth try after three syntax slips; the earlier parts took about six rounds for 250 lines, nearly
all ownership rules (a slice kept in a struct needs `.clone()`).

## Why it has its own reader

Blood 0.0.24 gives a Blood program no parser of Blood: `syntax` is a highlighting lexer, `blood rewrite`
runs only bundled passes, `blood map --json` lists declarations without bodies. So `marrow` has a lexer
(`lex.blood`) and reads only the shapes it translates. It never has to understand all of Blood,
because the desktop compiler already checks the same file: **a file `marrow` accepts has first passed
`blood check`**, so `marrow` can assume well-formed, well-typed input and refuse by shape.

## Commands

```
marrow tokens <theme.blood> <motion.blood> <pixel.blood> -o tokens.css
marrow types  <core.blood> -o types.ts
marrow bind   <core.blood> -o <dir>          wasm.blood beside the core; core.ts in <dir>
marrow view   <screens.blood> --contract <file> --routes <file> -o screens.tsx
marrow web    <core.blood> <screens.blood> --contract <file> --routes <file> --out <dir>     all of the above, and the wasm build
marrow check-contract <file> --kit <dir> --web <dir>
```

### tokens

Reads `pub const NAME: T = <number>` (the unit by the name's prefix: `SPACE_`, `TEXT_`, `H_` are points,
`*_NS` and `STEP` are times, `*_STEPS` counts), `motion.Spring { duration, bounce }` values, `GLYPH_*` bitmap
strings, and the fields of `Theme.dark()` and `Theme.light()` written as `ui.Color.from_rgb(0xRRGGBB, a)`.
A token written any other way is an error naming it, not a silent omission.

What it writes: sizes and times once on `:root` as `--mk-<name>`; colours as `--mk-color-<name>` three
times over, on `:root, [data-theme="light"]`, on `:root:not([data-theme="light"])` inside
`prefers-color-scheme: dark`, and on `[data-theme="dark"]`, so the theme follows the system, can be
set on the page, and can be set on any element for its subtree. `light-dark()` would say it once,
and was tried: bundlers lower it to a form that is resolved on `:root`, and a nested theme then
stays the page's. Under `prefers-reduced-motion: reduce` every duration token is `0ms`. All of it
is inside `@layer marrowkit`.

### types

Every `struct` and `enum` deriving `std.Json`, as TypeScript in the shape `std.json` writes: a struct is
an object; a unit variant is its name as a string; a variant with fields is `{ Name: { ... } }`;
`Vec<T>` is `T[]`; `Option<T>` is `T | null`; integers and floats are `number` (a `u64` past 2^53 is the
author's to avoid, and the doc says so).

### bind

By convention, from the core file: `pub fn Core.new() -> Core` makes one; `pub fn update(mut c: Core,
move m: Msg) -> Vec<Effect>` is the one way in; every `pub fn Core.name(c: Core, <plain args>) -> T`
where `T` derives `std.Json` is a view model. A plain argument is a number, a `bool`, a `str` or a type
that derives `std.Json` (the example's `list(show: Filter)`). It writes `wasm.blood` (four exports: `core_open`, `core_close`, `core_call`, `core_read`; a call is
JSON in, JSON out, the answer read into a buffer the caller owns) and `core.ts` (`class Core` with a
typed method for each). Built with `blood build --emit cdylib --target wasm32-unknown-unknown --opt z`;
the example's core with `rx`, `route` and `std.json` is 108 KB, 41.7 KB gzip. That build needs `wasm-ld`
on the machine (the prototype pointed `BLOOD_WASM_LD` at the one a Rust toolchain ships).

### view

Every `pub fn name(mut v: ui.View<Msg>, m: <Vm>, t: Theme)` becomes `export function Name({ m })`.

The subset, whole:

| Blood | TSX |
|---|---|
| `v.col(key, ui.Box { .. }) { mut v => .. }`, `v.row`, `v.row_at(key, id, ..)` | `<Col ..>`, `<Row ..>`, `<Row key={id} ..>` |
| `ui.Box` fields `w: .Fill`, `gap: SPACE_n`, `align` | the props `fill`, `gap={n}`, `align="center"` |
| `v.spacer(..)` | `<Spacer />` |
| a column whose only child is a loop | `<Col as="ul">` and its rows `<Row as="li">` |
| a kit call named in the contract | its component, by the contract's line |
| `if c { .. } else { .. }`, `if c { .. }` | `{c ? (..) : (..)}`, `{c && (..)}` |
| `for x in m.xs { .. }` | `{m.xs.map((x) => (..))}` |
| `m.a.b`, literals, `"text ${m.n}"`, `== != < > <= >= && || !`, `if` as a value | the same in TypeScript |
| `.is_empty()`, `.len()` | `.length === 0`, `.length` |
| `Type.Variant`, `Type.Variant { .. }` | the `std.json` shape, so it equals what the core sends |
| `.Some(Msg..)` on a control | `onClick={() => core.send(..)}` |
| `.None` / `if c { .Some(..) } else { .None }` | `disabled` / `disabled={!c}` and the handler |
| `Msg.Go { to: Screen.X { .. } }` | `render={<Link to=".." params={..} activeOptions={{ exact: true }} />}` from the routes file |
| `Msg.Back` | `router.history.back()` |
| `{ move s => Msg.X { text: s } }` | `(s) => core.send({ X: { text: s } })` |
| `v.on_key(ui.KeyIn.Enter, .., msg)` in a field's block | `onEnter={..}` |

The output carries no class names and no styles. Layout is the kit's `Row`, `Col` and `Spacer`
(`web/registry/ui/layout.tsx`), whose look is one object like any component's, and a gap is the
kit's `SPACE_n` by its number on both platforms. So a translated screen runs unchanged with
Tailwind, on the plain stylesheet, or on a look written by hand.

Everything else is refused: `let`, arithmetic, method calls, closures other than the two shapes
above, `match`, any other `v.` method. The cure is always one of two: a field in the view model, or
a platform screen. This is the line that keeps the tool's cost flat: a new kit component is a
contract line, not compiler code; the subset grows only when a new *shape* is admitted, and each
is a few dozen lines.

Known gaps from the prototype, for direction 4: after an error it must skip to the statement's
end (it reported one error a token); the list rule above is done by rewriting text and should be done on the
statement; a width limit and padding have no prop yet (the page's column is the app's, WEB.md); a box's defaults
are the desktop's on both sides (`align` start, `w` fill), so only what differs is written; imports
are sorted by line, not by module.

### The contract

`web/contract.marrow`, one line a kit function, parameters in order:

```
button(v, key, _, children, variant: enum, size: enum, onClick: msg, t)          Button      @/components/ui/button
button_named(v, key, _, children, aria-label, variant: enum, size: enum, onClick: msg, t)   Button   @/components/ui/button
checkbox(v, key, children, checked: check, onCheckedChange: msg, t)             Checkbox    @/components/ui/checkbox
text_field(v, aria-label: name, _, placeholder, value, _, _, _, _, t, onValueChange: send)   TextField   @/components/ui/text-field
badge(v, key, children, variant: enum, t)                                        Badge       @/components/ui/badge
title(v, key, children, t)                                                       Title       @/components/ui/title
default variant=primary size=default variant=plain
```

`v`, `key`, `t` and `_` are dropped; a bare name is a prop taking the expression; `enum` lower-cases a kit
variant; `msg` takes an `Option<Msg>`; `send` a closure to a message; `children` the element's content;
`default` lists props left unwritten. The routes file is as short:

```
List  /{-$show}    param show (All omitted, lower-case)
One   /tasks/$id   param id
```

In the prototype both tables are Blood literals inside `view.blood`; reading them from these files is
direction 4's.

## What it knows by itself, and what MarrowKit gives it

By itself (useful to any Blood project): the lexer; `types`; `bind` (any ui-free Blood core becomes a
typed wasm module for TypeScript); `tokens` (constants and colours to CSS variables); the statement
and expression translation of `view`, which knows no component.

Given by MarrowKit, as data: the contract (which kit functions exist and what each parameter is on
the web), the routes file, the names of token files and their unit prefixes, the import paths.
Another kit would bring its own contract and reuse the tool unchanged.

Targets are the third axis: today one writer, React TSX. A writer is the set of strings in the
right column of the table above; Solid, and later SwiftUI or Compose, are further writers over the
same reader and the same contract columns.

## One repository or two

Two, later. Today the contract format and the subset move with every component added, so a change
is one commit touching `compiler/`, `web/contract.marrow` and a component; across two repositories
that is two commits and a pin bump each time, for no reader's benefit yet. `compiler/` is written to
leave: it depends on nothing in `desktop/` or `web/`, takes everything of the kit's as files, and has
its own tests with their own fixtures. It moves to its own repository when its command line and
both file formats have gone two releases unchanged; from then MarrowKit pins it by tag in
`check.sh`, and the contract file states the format version it is written for
(`format 1` as its first line), which `marrow` refuses when it is newer than itself.

## Hot reload and debugging

The generated files are ordinary source in the web app, so Vite's hot reload and the browser's
debugger work on them as on hand-written ones; a Blood edit needs `marrow web` run again (a watcher,
later the Vite plugin), and a core edit rebuilds the wasm (5.7 s in the prototype), which reloads
the page. Each generated file's first line names its source. A bug in a screen is fixed in
`screens.blood`; a bug in logic is tested in Blood, once.
