# marrow: the translator

A command-line tool written in Blood that reads Blood source and writes what another platform needs.
It is small because it translates only what is declarative. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

It is about 3,400 lines of Blood without its tests, half of them for the screens, and one 1 MB executable.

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
marrow bind   <core.blood> -o <dir>          wasm.blood beside the core; types.ts and core.ts in <dir>
marrow view   <screens.blood> --contract <file> --routes <file> -o screens.tsx [--trace trace.json]
marrow web    <core.blood> <screens.blood>... --contract <file> --routes <file> --out <dir>  types, bind, view and the wasm build
marrow check-contract <file> --kit <dir> --web <dir>        writes nothing
```

`marrow --help` says what each reads and writes. `web` is the one an app runs: into its source folder it
writes `marrow/types.ts`, `marrow/core.ts`, `marrow/core.wasm` and `screens/<file>.tsx` for each file of
screens. A file that would say the same is left alone ("as it was: .."), so nothing that watches it
starts over; the page's files wait for a new core to be built, so that none is ever beside another's wasm,
and a core that Blood refuses leaves them all as they were. `@/marrow/react`, from the registry, gives `useCore()`
and `useBack()`. A command writes nothing until it has read everything and refused nothing: then it
exits 0 and names each file it wrote. When it refuses, it says all it found, one to a line, in the form
editors and terminals turn into a link, and exits 1 (2 when the command itself is wrong):

```
core.blood:14: Own does not derive std.Json, so it never leaves the core: add @derive(std.Json) to it
core.blood:15: Set<u64> has no JSON of its own: use a Vec, an Option, a Map<str, T>, or a struct that derives std.Json
marrow: 2 errors, nothing written
```

A generated file's first line says so and names its sources without their folders, so the same input
gives the same file wherever it is run.

### tokens

What a constant is follows from how it is declared, never from a list of names, so a kit can add a
spring or a size with no change here:

| Declared | Token |
|---|---|
| `pub const SPACE_1: f32 = 2.0` | `--mk-space-1: 2px`; a name ending in `_CAP` or `_RATIO` is a plain number |
| `pub const STEP: i64 = 40_000_000`, or any `*_NS` | `--mk-step: 40ms` |
| `pub const AVATAR_HUES: u64 = 8` | `--mk-avatar-hues: 8` |
| `pub const DAWN_STEPS: u64 = 4` | that count, `--mk-dawn-duration: 160ms` (a `STEP` each) and `--mk-dawn-ease: steps(4, jump-both)` |
| `pub const ROOM: motion.Spring = motion.Spring { duration: 0.22, bounce: 0.0 }` | `--mk-room-duration: 261ms` and `--mk-room-ease: linear(..)` |
| `pub const PANE: motion.Token`, a pair of springs or one of `motion`'s own by name | the same for the way in, and `--mk-pane-exit-duration`, `--mk-pane-exit-ease` |
| `pub const GLYPH_X: str = "##.\|..#"` | `--mk-glyph-x`, a mask image, with `--mk-glyph-x-w` and `-h` |
| a `ui.Color` of `Theme.dark()` and `Theme.light()`, written `ui.Color.from_rgb(0xRRGGBB, a)` | `--mk-color-<name>` |
| an `f32` there | an opacity, `--mk-<name>`: `--mk-dim` |

A value may be a sum of numbers and of other constants of the same files (`RISE: f32 = SPACE_2`). Not
tokens, and passed over: a `u8` (a font's slot), arrays, a theme's `bool`, and what is `priv`, but for
a `priv` `*_NS`. Anything else public is an error naming it, not a silent omission, and so are two
constants that would give one token.

- **A spring's duration is not its `duration`.** That number is the spring's period; the token is the time
  the spring takes to settle within half a hundredth of its way, and the curve is cut to that time. So
  a transition always takes both: `transition: translate var(--mk-room-duration) var(--mk-room-ease)`.
  The curve has as few points as keep it within 0.002 of the spring's own path (17 for one with no
  bounce), and a bounce goes past 1 as the spring does.
- **Steps** use `jump-both`: something has changed in the first step already, and the end is not cut.
- **What is translucent** is blended in linear light by Blood's `ui` and in sRGB by a browser, so each
  alpha is written as the one that comes nearest to the desktop's colour, over `body`; `dim` is
  matched as `muted` text on `body`. For an ink near grey this is exact; for a saturated one no alpha
  is, and the worst of the kit's (`selection`, light) is 11 of 255 off in one channel.

What it writes: sizes and times once on `:root` as `--mk-<name>`; colours as `--mk-color-<name>` three
times over, on `:root, [data-theme="light"]`, on `:root:not([data-theme="light"])` inside
`prefers-color-scheme: dark`, and on `[data-theme="dark"]`, so the theme follows the system, can be
set on the page, and can be set on any element for its subtree. `light-dark()` would say it once,
and was tried: bundlers lower it to a form that is resolved on `:root`, and a nested theme then
stays the page's. Under `prefers-reduced-motion: reduce` every duration is `0ms`, but for `HOLD` and any
`*_HOLD`: how long a word stays to be read is no motion. All of it is inside `@layer marrowkit`.

### types

Every `struct` and `enum` deriving `std.Json`, as TypeScript in the shape `std.json` writes: a struct is
an object; a unit variant is its name as a string; a variant with fields is `{ Name: { ... } }`;
`Vec<T>` is `T[]`; `Option<T>` is `T | null`; `Map<str, T>` is an object by key; a type with a rule
(`type Percent = u64 where ..`) is its base; type parameters stay. Integers and floats are `number`: a
`u64` past 2^53 loses its last digits in JavaScript, which is the author's to avoid (an id that long
belongs in a `str`). Names stay as Blood has them, since they are the names in the JSON, and a `///`
comment comes along as the editor's hint.

Refused: a field whose type does not derive `std.Json`, has no JSON (a tuple, an array, a `Set`), or
is declared in another file; and `@std.Json(..)` that writes another shape (`rename`, a tag).

### bind

By convention, from the core file: `pub fn Core.new() -> Core` makes one; `pub fn update(mut c: Core, move
m: Msg) -> Vec<Effect>` is the one way in; every `pub fn Core.name(c: Core, <args>) -> T`, where `T` and
the arguments are JSON, an enum as well as a number (the example's `list(show: Filter)`), is a view
model. A core that breaks the first two is refused. A function that
looks like a view model and is none (it needs a platform, fails, or gives what has no JSON) is not an
error, since Blood may call it: it is named, with why, when the command ends.

It writes three files:

- `wasm.blood` beside the core, in its namespace: four exports, `core_open`, `core_close`, `core_call`,
  `core_read`. A call is JSON in, JSON out, the answer read into a buffer the caller owns; an answer
  that starts with `!` says why the call could not be read, and `core.ts` throws it. A `wasm.blood` that
  marrow did not write is never written over. It is part of the core's package on the desktop too,
  where nothing calls it.
- `types.ts`, what `marrow types` writes, and `core.ts`, `class Core` with a typed method for each view model:

```ts
  list = (show: t.Filter): t.ListVm => this.#view({ List: { show } })
```

The core's `package.blood` has to name the exports once. `blood check` passes without it, but Blood
neither builds nor tests the package, so the line and `wasm.blood` are committed together; `marrow bind`
says so while it is missing:

```
ffi: Ffi { symbols: ["core_open", "core_close", "core_call", "core_read"] }
```

`core.ts` has `loadCore()` too: it brings `core.wasm` in, and a `Core` is made after it. When it does not come
that fails, and calling it again asks again, so a page can say so and try once more.

`marrow web` then builds the core beside `core.ts`, as
`blood build <core> --emit cdylib --target wasm32-unknown-unknown --opt z -o <dir>/core.wasm` would. The example's, with `rx`, `route` and `std.json`, is 107 KB, 41 KB gzip.
That build links with `wasm-ld`: the one `BLOOD_WASM_LD` names, one on the PATH, the one inside a Rust
toolchain, or Homebrew's. With none, `marrow` says in one line what to install.

### view

Every `fn name(mut v: ui.View<Msg>, .., t: Theme)` becomes a component, exported when it is `pub`:
`list_screen(mut v, m, t)` is `export function ListScreen({ m })`. A function that draws a part of a screen
is a component too, with what it takes between the view and the theme as its props, and a call of it
in the same file is `<LetterRow row={row} />`. A function whose first parameter is no view is passed over.

The output is what a person would have written: the imports it uses and no other, packages first; a
key on each item of a list; a default never said (the contract names them); laid out as prettier
lays it out at shadcn's settings, so a formatter changes nothing; the same bytes from the same source.
Its first line says `// Generated by marrow from screens.blood. Do not edit.`

With `--trace` it also writes what became of each kit call, a JSON list in the order of the source:
the call's `line`, the `call` and its `component` and `module`, the words a reader knows it by
(`name`, with `null` where a value stands: `[null, " left"]`) and the `tsx` it became. The
documentation site ties a line of a screen to its control in both apps by it.

The subset, whole:

| Blood | TSX |
|---|---|
| `v.col(key, ui.Box { .. }) { mut v => .. }`, `v.row`, `v.row_at(key, id, ..)` | `<Col ..>`, `<Row ..>`, `<Row key={id} ..>` |
| `ui.Box` fields `w: .Hug`, `gap: SPACE_n`, `align` | the props `fill={false}`, `gap={n}`, `align="center"`; what a box is anyway is not written |
| `v.spacer(..)` | `<Spacer />` |
| a box whose only child is a loop of boxes | `<Col as="ul">` and its rows `<Row as="li">`; the kit's `list` and `item` are `<List>` and `<Item>` |
| a kit call named in the contract | its component, by the contract's line |
| `if c { .. } else { .. }`, `if c { .. }` | `{c ? (..) : (..)}`, `{c && (..)}` |
| `for x in m.xs { .. }` | `{m.xs.map((x) => (..))}` |
| `m.a.b`, literals, `"text ${m.n}"`, `== != < > <= >= && || !`, `if` as a value | the same in TypeScript |
| `.is_empty()`, `.len()` | `.length === 0`, `.length` |
| `Type.Variant`, `Type.Variant { .. }` | the `std.json` shape, so it equals what the core sends |
| `.Some(Msg..)` on a control | `onClick={() => core.send(..)}` |
| `.None` / `if c { .Some(..) } else { .None }` | `disabled` / `disabled={!c}` and the handler |
| `Msg.Go { to: Screen.X { .. } }` | `render={<Link to=".." params={..} />}` from the routes file; `activeOptions={{ exact: true, includeSearch: false }}` where the address begins another (the second when it has no `?q` of its own, so that a stray query does not unmark the link) |
| `Msg.Back` | `back()`, from `useBack()`: the page before, or home from the first of a tab |
| `{ move s => Msg.X { text: s } }` | `(s) => core.send({ X: { text: s } })` |
| `v.on_key(ui.KeyIn.Enter, .., msg)` in a field's block | `onEnter={..}` |

The output carries no class names and no styles. Layout is the kit's `Row`, `Col` and `Spacer`
(`web/registry/ui/layout.tsx`), whose look is one object like any component's, and a gap is the
kit's `SPACE_n` by its number on both platforms. So a translated screen runs unchanged with
Tailwind, on the plain stylesheet, or on a look written by hand.

Everything else is refused: `let`, arithmetic, method calls, closures other than the two shapes
above, `match`, `is`, a loop over numbers, any other `v.` method, a `ui.Box` field with no prop. One error a
statement, each on its own line of the source, and the rest of the screen is still read:

```
screens.blood:12: a screen works nothing out, and + does: make the result a field of the view model
screens.blood:19: date_picker is in no contract, so it has no component on the web: add its line to the app's routes file, under the component it is, or make this a platform screen
screens.blood:32: what this loop draws is not one box with an id of its own, so neither the desktop nor React can tell its items apart: put it in v.row_at("row", row.id, ..)
marrow: 3 errors, nothing written
```

The cure is one of three: a field in the view model, a line in the contract, or a platform screen. This is
the line that keeps the tool's cost flat: a new kit component is a contract line, not compiler
code; the subset grows only when a new *shape* is admitted.

It also refuses what would work and be worse: a control with no name for a screen reader, a link that is
sometimes disabled, a key other than Enter in a field.

What two screens unlike the example (settings; a list beside its letter) could not say, the most
wanted first:

1. **A choice of several**: `radio_group`, `segments`, a select. The kit takes a list of names and an index;
   the web takes an element for each choice, and by value. It needs a kind of its own in the contract.
2. **What may be missing**: `if m.letter is .Some(l) { .. }`. Today the view model carries a `bool` beside it.
   TypeScript has the same shape, so this is the cheapest to add.
3. **A box's own width, a least or a most, padding, the end of a row**: a fixed list beside a wide detail.
   `wrap` is a prop of `Row` already and is not read yet. A spacer does for the end of a row.
4. **Plain text**: the kit has no line of text but `title` and `badge`, and `v.text` takes a style. A `text(v, key,
   text, kind, t)` in the kit would do, and `dialog_text` waits for a component of its own.
5. **`match` on a variant**, for a screen in one of several states.
6. **Asking**: `confirm` is a dialog on the desktop and a promise on the web; a `dialog` with two buttons says the same.
7. **A field's clear button, a glyph on a button**: the web has a label for the first and nothing for the second.

### The contract

`web/contract.marrow` says what each of the kit's functions is on the web. A component's line, then the
kit's functions that are it, each with all its parameters in the kit's order:

```
format 1

Button  @/components/ui/button  variant=primary size=default
  button(v, key, symbol as nothing, label as children, kind as variant: enum, size as size: enum, msg as onClick: press, t)

Dialog(open) > DialogContent  @/components/ui/dialog
  dialog(v, key, title as title, w as ignored, close as Dialog.onOpenChange: change, t, body as children)
```

On the component's line: the props it always has, in brackets; a component around it, before `>`; where it
is imported from; and the defaults, which are left unwritten. On a function's:

| Written | The argument becomes |
|---|---|
| `v`, `key`, `t` | nothing: the desktop's own |
| `x as children` | what stands between the tags |
| `x as prop` | the prop, as it is; `Dialog.prop` puts it on the outer component |
| `: enum` | a kit variant by its name in lower case: `IconSm` is `"icon-sm"` |
| `: check` | `.Checked`, `.Unchecked` and `.Indeterminate` as `true`, `false` and `"indeterminate"` |
| `: name` | a name for a screen reader, which may not be empty; on the prop `label` it names the field inside, and a field outside one may leave its name empty when it has a `placeholder`, which names it then |
| `: press` | an `Option<Msg>`: a handler and `disabled`, or a link |
| `: change` | the same for a control that is never a link |
| `: chosen` | the kit's `State { chosen: .Some(on) }`, for one of several buttons or links: the prop is `on` |
| `: send` | a closure from a text to a message |
| `: enter` | the block a field binds its Enter in |
| `x as nothing` | an error unless it says nothing (`""`, `false`, `.None`): the web has nothing like it |
| `x as ignored` | nothing: the web decides it by itself |

When a parameter of the kit changes, `marrow check-contract` (part of the gate) says which line and
writes the new one, with a question mark for what only a person knows:

```
web/contract.marrow:20: button takes v, key, label, name, kind, size, msg, t (desktop/kit/button.blood:116), and this line has v, key, symbol, label, kind, size, msg, t: write button(v, key, label as children, name as ?, kind as variant: enum, size as size: enum, msg as onClick: press, t)
```

It also says when a function or a component is gone, when a kind does not fit the parameter's type,
and when the kit has a variant the component has not. It reads the component's file for the name and
the variant, not for each prop: `tsc` on the generated screens does that.

`desktop/kit` here is older than the kit it comes from, which has a `title`, a `list` with its `item`s, a
`button_in` for one of several choices and a name on `text_field`. Their lines stand as comments at
the end of the contract, and were held to that kit and to the web's components. On the day it lands:
take the old `text_field` line out and the comment marks off, take `title` out of the example's routes
file, and run `marrow web`. `page` has no line, since it takes the window's scrolls: it stays in each
platform's shell; on the web that is `<Page>` (WEB.md).

**An app's own component** never touches ours. The app's routes file takes the same lines, and where both
name a function, the app's line counts:

```
format 1

List  /{-$show}  show=All
One   /tasks/$id
Find  /find?q

Title  @/components/ui/title
  title(v, key, text as children, t)
```

A screen's line is its variant of the core's `Screen`, its address as the router writes it, and what the
address leaves out when a field has that value. `?q` at the end is a search parameter. A field of the
screen that the address does not hold, or the other way round, is an error.

## What it knows by itself, and what MarrowKit gives it

By itself (useful to any Blood project): the lexer; `types`; `bind` (any ui-free Blood core becomes a
typed wasm module for TypeScript); `tokens` (constants and colours to CSS variables); the statement
and expression translation of `view`, which knows no component.

Given by MarrowKit, as data: the contract (which kit functions exist and what each parameter is on
the web), the routes file, the token files. Its own still: the prefix `--mk-` and the layer `marrowkit`,
two constants in `tokens.blood`; and in `view.blood` the module of `Row`, `Col` and `Spacer`,
`@/components/ui/layout`, and `@/marrow/react`, `@/marrow/types` and TanStack's `Link` and `useRouter`.
Another kit would bring its own contract and reuse the tool unchanged.

Targets are the third axis: today one writer, React TSX. A writer is the set of strings in the
right column of the table above; Solid, and later SwiftUI or Compose, are further writers over the
same reader and the same contract columns.

## One repository

The compiler lives here, in `compiler/`, and stays here. The contract format and the subset move with
every component added, so a change is one commit touching `compiler/`, `web/contract.marrow` and a
component, and the three always fit each other. It still depends on nothing in `desktop/` or
`web/`, takes everything of the kit's as files, and has its own tests with their own fixtures.

## Hot reload and debugging

The generated files are ordinary source in the web app, so Vite's hot reload and the browser's
debugger work on them as on hand-written ones. Nobody runs `marrow` for them: the Vite plugin
`web/registry/marrow/vite.ts` does, before a build and, in dev, whenever the core, a file of screens, the contract
or the routes is saved (any `.blood` file beside the core or the screens counts). A build stops at what `marrow`
refuses; in dev it is Vite's overlay, with the file, the line and the cure, over the last page that was right,
and goes when the source is right again. A changed screen keeps the page's state; a changed core loads the page again.
From a save to the changed page took 0.8 s for a screen and 0.8 to 1.8 s for the core, on an Apple laptop with
little else at work, in the three browsers, with the compiler run from its source (`tests/dev.spec.ts` of the example prints it).
`marrow` reads shapes, not types: a field that is not there passes it, and `tsc` and `blood check` in the gate say so. Each generated file's first line names its source. A bug in a screen is fixed in
`screens.blood`; a bug in logic is tested in Blood, once.
