# MarrowKit: one source, a desktop app and a web app

Status: design, with prototypes measured on 2026-12-27. Built in this repository: `desktop/`, and the
skeleton of the rest (direction 0). The web side is in [WEB.md](WEB.md), the translator in [COMPILER.md](COMPILER.md).

## The answer in one paragraph

The source is Blood. An app is three things: a **core** (state, messages, effects and the view
models its screens read: plain Blood with no `ui`), **screens** (functions from a view model to kit
components, with no logic in them), and a thin **shell** per platform (window, storage, network,
routes). The desktop compiles the core and the screens as they are. For the web, `marrow`, a small
tool written in Blood, reads the same files and writes what a web developer would have written by
hand: `tokens.css` from the theme, TypeScript types from the core's types, a typed binding to the
core built as WebAssembly, and the screens as readable TSX over a web kit that is shadcn-style
components on UI SDK, routed by TanStack Router and rendered on the server by TanStack Start.
The web kit's look is Tailwind 4 by default and not required: the same components run from one
plain stylesheet compiled from their own classes, and either renders the same pixels.
Mobile joins the desktop's side: Blood `ui` has iOS and Android hosts, so the core and screens
compile there as they are.

## What was built and measured

Everything below was run, in prototypes that are not in this repository.

| | A. Blood `ui.web` | C. shared core, hand views | B+C. shared core, translated views |
|---|---|---|---|
| What is written once (tasks example) | everything | core: 177 lines | core 177 + screens 48 = 225 lines |
| Written per platform | host page | desktop views 48, web views 62, shells | shells only: web 94 lines (router, 3 route files), desktop about 95 |
| The page | 4 canvases; an invisible mirror of buttons and inputs | real DOM | real DOM (the same components) |
| Links, URLs | none (0 `<a>`) | real links, back and forward | the same |
| Text selection | none: text is painted | native | native |
| Accessibility tree | buttons with empty names (the name is in `aria-description`) | named controls, links, checkboxes with state | the same |
| SSR, SSG | none | 6 pages prerendered; readable with JavaScript off | the same |
| Download (gzip) | 279 KB wasm + 38 KB host JS = 317 KB | 156 KB JS (React, Router, Start, UI SDK) + 42 KB wasm + 5.5 KB CSS without Tailwind, about 9 KB with it | the same |
| Ours inside that | all of it | about 6 KB JS + the 42 KB core | the same |
| Tool cost | none | tokens 161 + types 89 + lexer 116 lines of Blood | + 558 lines for the screens |
| Looks | the desktop's own pixels (labels clipped, no fonts in the prototype) | CSS; close, not compared pixel by pixel | the same |

A is the least work and is not a web app: no links, no selectable text, no server rendering, and
317 KB before any font. It stays useful for one thing, a live preview of the desktop kit inside a
docs page, and is not on the path.

C is the floor: it already removes the expensive duplication (logic, state, types, tokens) and is
what the web kit needs anyway. B is 558 more lines of Blood on top of C and makes the screens
single-source too. The translated `screens.tsx` replaced the hand-written views in the prototype and
passed the same browser test (typing and Enter add a task, Space toggles, links navigate, back
works, the guard redirects).

So: **C first, B on top of it, in one version.** C alone gives most of the value and is the first
three directions; if the translator slipped, the version would still be whole.

## The three kinds of file

```
core.blood      state, Msg, Effect, update, view models     no ui, no kit        shared: compiled natively and to wasm
screens.blood   fn screen(mut v, m: Vm, t: Theme)           kit calls only       shared: compiled natively, translated to TSX
shell           window, storage, network, route files       platform code        per platform, small
```

The rule that keeps the translator small: **a screen computes nothing.** It reads fields of its view
model, branches and loops on them, and puts messages on controls. Anything computed (a count, a
filter, a label that depends on state) is a field of the view model, computed in the core, where
it is tested once. This is also what makes the screens the same on every platform.

A message a control carries is a core `Msg`. Two are navigation and belong to the platform's router:
`Msg.Go { to: Screen }` and `Msg.Back`. On the desktop the shell hands them to `route`; on the web the
translator turns `Go` into a TanStack `<Link>` (a real `<a href>`) and `Back` into `useBack()`: the page before,
or home from the first page of a tab, where there is none.
So the address is the only place that says what is shown, and the core keeps no copy of it: a view
model takes what the address says as an argument (`Core.list(show)`, `Core.one(id)`). A desktop shell
has messages of its own too (a theme, a toast closed), and wraps each screen in `v.scope`, which
turns the core's messages into its own.
Effects (`Effect.Toast`, `Effect.Save`, later `Effect.Load`) come out of `update` and each shell does them
with its platform's means: `flow.Resource` and files on the desktop; TanStack Query, `fetch` and the
UI SDK toaster on the web.

## Escapes

- **A platform screen.** A screen that needs something outside the subset (a canvas, an editor, a
  drag) is written twice on purpose: `chart.blood` in the desktop app and `chart.tsx` in the web app,
  both taking the same view model type, which is still generated. The translator never sees it.
- **A platform component.** A kit component without a web counterpart gets a line in the app's
  routes file that names a component the web app supplies.
- **Untranslatable code** is an error with its file and line and what to do instead
  (`screens.blood:5: a screen works nothing out, and + does: make the result a field of the view model`).
  Nothing is guessed, skipped or stubbed, and no output file is written.

## The repository

```
workspace.blood            root (Blood reads a fetched repository's workspace only here)
registry.json              root: makes the repository a shadcn registry, no server, no build
desktop/                   the Blood kit, as it is: rx route flow edit prim probe snap all/ kit/
compiler/                  marrow: Blood package, a workspace member, no dependency on desktop/
web/
  registry/                the web kit's files, as the registry serves them
    ui/*.tsx               components over UI SDK; each one's look is one object of Tailwind classes
    ui/page.tsx            Page, List, Item: a screen's column, where the keyboard lands on a new one
    ui/layout.tsx          Row, Col, Spacer: what translated screens are laid out with
    styles/tokens.css      generated by marrow from desktop/kit, committed
    styles/marks.css       the tokens' bitmaps as Tailwind's theme keys, written by plain.mjs
    styles/marrowkit.css   for Tailwind: the tokens under mk- names, notch, marks, dither (hand-written)
    styles/marrowkit.plain.css   for everyone else: the same look compiled once, committed
    styles/plain.entry.css       what the gate compiles it from
    lib/utils.ts           the joining `cn` of an app without Tailwind; one with it has shadcn's
    marrow/react.ts        useCore, useVm, useBack (20 lines)
    marrow/start.tsx       starts the page once its core is in, or says that it did not come (23 lines)
    marrow/vite.ts         the Vite plugin that runs marrow, so that no person has to (62 lines)
  contract.marrow          kit function -> web component, one line each (compiler's input)
  gallery/                 a Start app showing every component in every state; the browser tests run on it,
                           built twice: with Tailwind, and with no Tailwind on the plain stylesheet
  package.json             private; only what the gate needs
  plain.mjs, installs.mjs  compiles the plain stylesheet; tries the two install paths in scratch apps
examples/tasks/
  core/                    core.blood, wasm.blood (generated)      workspace member, package `tasks`
  app/                     screens.blood; shell.blood, store.blood, main.blood; parts.blood (what the
                           kit lacks); kit/ (its copy)             workspace member, the desktop app
  web/                     the Start app: router.tsx, client.tsx, tasks.ts (the store and the effects), routes/,
                           routes.marrow, generated src/marrow/ and src/screens/
examples/plain/            a small Vite app with no Tailwind installed: the plain stylesheet, one
                           component's look rewritten by hand in CSS, and an override in the app's own CSS
package.json, pnpm-workspace.yaml, pnpm-lock.yaml    one JavaScript workspace; every version is in the second
docs/
site/                      the documentation, a Start app; everything in it is made from the folders above
  pages/*.md, samples/     what a person writes: the guides, and the commands they show
  keys/*.ts                what each key does with a component; the page's table, and its test
  gen/                     reads the repository, writes site/.gen; after.ts holds the built files to it
  desk/                    the example's desktop app and the kit's frames, as a wasm module
  vercel.json              how it is served: addresses, redirects, headers; host.ts serves it so for the tests
mobile/                    later
check.sh                   the one gate
```

`desktop/` is not edited here while its source is still in the application it came from; anything the
plan needs from the kit that it lacks (`title`, a semantic `list`, a width limit) lives in
`examples/tasks/app` until that source lands, then moves into `desktop/kit`.

### Starting a project

Desktop (unchanged): a git dependency with `path: "desktop/all"`, and a copy of `desktop/kit` and `desktop/fonts` in
the app, the kit's files in the app's namespace (`desktop/kit/README.md` has the commands). `desktop/install.sh` installs Blood.

Web only, no Blood at all, with Tailwind (the default):

```
npx shadcn@latest init --base ui-sdk --preset nova
npx shadcn@latest add <registry>/marrowkit      # tokens and marrowkit.css, and its @import in your CSS
npx shadcn@latest add <registry>/button         # each component, by name
```

Without Tailwind: `shadcn init` refuses (it was tried: "No Tailwind CSS configuration found"), but
`shadcn add` needs only a `components.json`, so the project gets that one file by hand (WEB.md has
it, 12 lines) and then:

```
npx shadcn@latest add <registry>/marrowkit-plain    # marrowkit.plain.css and a plain cn
npx shadcn@latest add <registry>/button
```

and imports `@ui-sdk/core/layer.css` and `marrowkit.plain.css` once. Both paths were run with shadcn
4.24.1 against the registry built locally and served over HTTP; the address at marrowkit.com was not.

Both from one source: an app of one's own is made from the example, outside the repository.
`examples/new.mjs` copies `examples/tasks` and gives each file the addresses it has there: the packages from
Git, the kit's components as files, exact npm versions, and `marrow` built into the folder.

```
git clone https://github.com/letstri/marrowkit.git
sh marrowkit/desktop/install.sh         # with no Blood yet
node marrowkit/examples/new.mjs myapp
cd myapp
blood pkg lock
blood run app
cd myapp/web                            # in another terminal
npm install
npm run dev
```

A site that is there already takes `npx shadcn@latest add <registry>/marrow` and one plugin in its
`vite.config.ts`:

```ts
marrow({ core: "../core/core.blood", screens: ["../app/screens.blood"], contract: "contract.marrow", routes: "routes.marrow" })
```

Nobody runs `marrow` by hand: the plugin does, before a build and in dev at each save (COMPILER.md). It
writes `src/marrow/types.ts`, `src/marrow/core.ts`, `src/marrow/core.wasm` and
`src/screens/screens.tsx`. The plugin runs the `marrow` on the PATH, built with
`blood build compiler` from this repository, or what its option `marrow` names: an app made as above names its own, the example
names `compiler/` itself, through `blood run`. A project with a shared core has Blood installed already.

No npm package is needed for the first version: components arrive as files, and what `marrow` writes
are files in the app. On npm `marrowkit` and the scope `@marrowkit` looked free on 2026-12-27 and
should be reserved by the owner when the repository goes public. The Vite plugin is a file too; it would be
the first worth publishing (`@marrowkit/vite`, or `@letstri/marrowkit-vite` if the name is gone by then).

### Versions and the gate

One version for the repository, one tag, one changelog (`CHANGELOG.md` at the root, sections
Desktop, Web, Compiler). A consumer pins the tag on both sides: the Blood dependency's `tag` and the
registry address's `#tag`. A change to a kit component's parameters is a change to its line in
`web/contract.marrow` and to its web component in the same commit; the gate fails otherwise.

`check.sh` at the root runs, in order and a part at a time: nothing private and one version;
`desktop/check.sh`; `blood test compiler`; `marrow tokens` and a
diff against the committed `tokens.css` (stale output fails); what `marrow bind` writes, type-checked;
`marrow check-contract` (every function of
the kit the contract names exists with those parameters, in that order and of a type its line fits, and
every component with the kit's variants); the
plain stylesheet compiled again and diffed as the tokens are; `shadcn registry validate`; the gallery
built both ways and its browser tests, among them its screenshots with Tailwind and without, equal
to the pixel; the example built both ways (`blood build examples/tasks/app`,
`marrow web` into a copy, which fails the gate when a committed file is not what the source gives, then
`vite build` with prerender) and its browser tests, on the built site and on a dev server; `examples/plain`, built, tested and
with no Tailwind among its packages; the documentation, built from all of it, where a component, package or
command with no page, a sample whose text has moved, a dead link or a page over its weight fails the
build, and then its browser tests. The two install paths need the network, so they run only when
asked: `sh check.sh installs`.

The documentation is served by Vercel as files alone: no function, and nothing is built there, where there
is no Blood. The build puts `site/vercel.json` among the files, and the folder is uploaded as it is, from the
root, the first time after signing in with `npx vercel@latest login`:

```sh
pnpm --filter @marrowkit/site run build
npx vercel@latest link --cwd site/dist/client --project marrowkit --yes
npx vercel@latest deploy --cwd site/dist/client          # a preview, at an address of its own
npx vercel@latest deploy --cwd site/dist/client --prod   # marrowkit.com
```

Each build empties the folder, so `link` comes after each. The project is connected to no Git repository.

Until the first tag, what a page prints for a Blood manifest is `config.ref` in the root's `package.json`: the
branch `main`. The day there is a tag, that one line becomes `tag: \"v0.1.0\"`.

### Working in a direction

A step of `check.sh` whose part is not here yet is skipped by name and starts by itself when the file it waits
for exists; the script's header and its messages say which.

Once in a new clone or worktree: `pnpm install`. Then, besides `sh check.sh` for everything:

| Direction | Its part of the gate | While working |
|---|---|---|
| 1, 4 Compiler | `sh check.sh compiler` | `blood test compiler`, `blood run marrow.main -- tokens ...` |
| 2 Web kit | `sh check.sh web`, `sh check.sh installs` | in `web/`: `pnpm dev`, `pnpm build`, `pnpm typecheck`, `pnpm test` (on what was built), `pnpm run plain` |
| 3 Example, desktop | `sh check.sh example` | `blood test examples/tasks/core`, `blood run tasks_app.main` |
| 5 Example, web | `sh check.sh example` | in `examples/tasks/web/`: `pnpm dev`, `build`, `typecheck`, `test` |
| Documentation | `sh check.sh site` | in `site/`: `pnpm dev` (a save anywhere it reads from writes its pages again), `build`, `test` |

`web/registry/styles/tokens.css` is generated, so only the compiler's directions change it, by
committing what `marrow tokens` writes; its names (`--mk-color-*` for inks) are what the web kit uses.
`marrowkit.plain.css` holds the tokens and the components' look, so whoever changes either runs
`pnpm run plain` in `web/` and commits it; a merge that conflicts there is settled by running it again.
In `CHANGELOG.md` each direction writes under its own heading.

## The layer map

| Layer | Desktop (Blood) | Shared | Web uses as it is | Ours on the web |
|---|---|---|---|---|
| Reactivity | `rx` | `rx` inside the core (wasm) | React, `useSyncExternalStore` | `useVm`, 4 lines |
| Routing | `route` | the `Screen` enum and the routes table | TanStack Router: links, params, search, guards, history, scroll | route files, about 20 lines each |
| Async data | `flow.Resource`, `flow.Jobs` | `Effect` and `Msg` types | TanStack Query, Router loaders, pending and error components | the effect switch, `tasks.ts` in the example |
| Behaviour | `prim` | none (it is input handling) | UI SDK: focus, roving, typeahead, layers, dismissal, positioning | nothing |
| Look | `kit/` | the contract (names, variants, sizes) | Tailwind 4 by default; nothing at all on the plain stylesheet | `web/registry/ui`, 11 to 63 lines a component, the look one object in each |
| Tokens | `kit/theme.blood`, `pixel.blood` | those files are the source | CSS custom properties | none (generated) |
| Motion | `kit/motion.blood`, `prim.Sprung` | the same tokens | CSS transitions, `linear()` easing, `steps()` | none (generated) |
| Editor | `edit` + `prim` | none in v1 | `<textarea>`, UI SDK Textarea | nothing; a code editor later is a library's |
| Docking | `prim` (tiles, the ui-free dock model) | the dock model, through the core, later | UI SDK Resizable for splits | tab groups, later |
| Lists at size | `prim` windowed list | none | UI SDK `createVirtualizer` | nothing |
| Tests | `probe`, `snap` | core tests run once, in Blood | Playwright, its accessibility snapshots | the test files |
| Static pages | the example's `site` | the core | TanStack Start prerender | config, one line |

Motion has room in the tokens as it is designed elsewhere: a spring is `{duration, bounce}` and
becomes `--mk-<name>-duration` and `--mk-<name>-ease` (a `linear()` curve sampled from the spring); a
stepped change (`STEP`, `*_STEPS`) becomes the same two, with `steps(n, jump-both)`. A transition takes
both: the duration is when the spring has settled, and means nothing with another curve. The rule "a bitmap changes in
steps, a box moves on a spring" carries over unchanged. Reduce Motion is `prefers-reduced-motion`.

## Mobile

The default: the same as the desktop. `ui.ios` and `ui.android` are hosts of the same `ui`, so
`core.blood` and `screens.blood` compile there as they are, with a shell per platform. Not run here.
If native controls are wanted later, the translator gains a SwiftUI and a Compose target with the
same contract file, and the core is linked natively (a C ABI over the same JSON calls), which is
also what removes hand-kept twins of logic in Swift and Kotlin.

## Work, in directions

Each direction owns the paths named and touches no others. Gate for all: `sh check.sh` green.

**0. Skeleton (first, alone).** Owns: root `registry.json`, `check.sh`, `CHANGELOG.md`, the new members in
`workspace.blood`, `pnpm-workspace.yaml` and every `package.json`, empty `compiler/package.blood`,
`examples/tasks/{core,app,web}` and `examples/plain` as empty packages, `web/plain.mjs`,
`web/installs.mjs`, and `web/registry/styles/` copied from the prototype so direction 2 can start.
Done when: `blood check` passes at the root, `desktop/check.sh` still passes, `check.sh` runs the steps
that exist and skips, by name, those that do not yet.

**1. Compiler: tokens, types, bind.** Owns `compiler/` except `view.blood` and `contract.blood`, and
the generated `web/registry/styles/tokens.css`. From the
prototype's `lex`, `tokens`, `types`; adds `bind` (COMPILER.md). Done when: its tests pass; `marrow tokens`
reproduces every value of `Theme.dark()` and `Theme.light()` and every `GLYPH_`; `marrow bind` output for
the example type-checks under `tsc --strict`.

**2. Web kit.** Owns `web/` except `contract.marrow` and `tokens.css`, `examples/plain/`, root `registry.json`
items. The fourteen components of WEB.md and `layout.tsx`, each with its look in one object and its
variant and size as data attributes, each in the gallery in every variant and state; `marrowkit.plain.css`
compiled from them; the plain example. Done when: the
browser tests of WEB.md pass in Chromium, WebKit and Firefox; the gallery with Tailwind and the
gallery without it screenshot the same; `shadcn registry validate` passes; a scratch app made by
each of the two install paths above builds and shows a button.

**3. Example, shared and desktop.** Owns `examples/tasks/core` and `examples/tasks/app`. Moves the tasks
example to core + screens + shell as in the prototype. Done when: `blood test` passes with the
example's existing tests ported to the core; the window runs; no `ui` in `core/` (`check.sh`
holds it).

**4. Compiler: screens.** After 1; alongside 5. Owns `compiler/view.blood`, `compiler/contract.blood`,
`web/contract.marrow`, `examples/tasks/web/routes.marrow`. Screens are laid out with `Row`, `Col` and `Spacer` and carry no class names (COMPILER.md), so the
same output runs on either look. Done when: the example's `screens.blood` translates to TSX that type-checks; a
test file of refusals yields one error a statement with the right line; golden tests for each
contract line.

**5. Example, web.** After 1, 2, 3. Owns `examples/tasks/web` except `routes.marrow`. Hand-written screens first, replaced by
direction 4's output when it lands. The list's filter is a path segment, not a search parameter, so each filter is its own
prerendered file (WEB.md says why). Done when: prerender writes every page; the example's browser
tests pass with no console error.

**6. Words.** Last. Owns `README.md`, `docs/` except these three files' design content. A stranger's
path: what it is in three sentences, the two-output example, the three start paths, the component
list with pictures of both platforms.

Order: 0, then 1 ∥ 2 ∥ 3, then 4 ∥ 5, then 6.

## The owner's decisions (the default is taken unless told otherwise)

1. **Where the compiler lives.** Decided: in `compiler/` of this repository, for good.
2. **React first.** Default: React 19 only. Solid is a second target of the translator later, not a
   second kit now. Reasons in WEB.md.
3. **The translator in the first version.** Default: yes, at the subset of COMPILER.md. Without
   it the version is still whole (C).
4. **npm.** Default: publish nothing; reserve `marrowkit` and `@marrowkit` (only the owner can).
5. **UI SDK is a beta.** Default: pin the exact version, raise it deliberately. The exit, if it
   stalls: Base UI has the same part model and shadcn has a base for it; components are files, so
   the move is file by file and the translator's output does not change.
6. **Mobile.** Default: Blood's own hosts, after the web. Native generation only if asked.
7. **Tailwind.** Decided by the owner: the default, and not required. The components carry
   Tailwind 4 classes; an app without Tailwind imports one generated stylesheet instead, and
   `examples/plain` shows that and a look rewritten by hand. One source for the look; nothing is kept twice.
8. **The token prefix.** Default: `--mk-`.
9. **The web licence.** Default: the same as `desktop/LICENSE.md`.

## Not verified

- Blood's own hosts for the web, iOS and Android (`ui.web`, `ui.ios`, `ui.android`): the kit was not run on them.
- The shared screens were type-checked against the real kit (`blood check`), not run in a window.
- No screen reader was run on the web kit: its roles, names and descriptions are tested, not what one says.
- The registry was tried from a server on one machine, not from marrowkit.com nor by its address on GitHub (`letstri/marrowkit/button`).
- The web look was not compared with the desktop pixel by pixel, nor at fractional device pixel ratios.
- Motion's `linear()` curves are generated and held to the
  spring's own path by a test, but no component plays one yet.
- The tasks example was served by Vite's preview, with its server; not by a static host alone, where `/tasks/2` needs
  the host to answer with a page that is not another's.
- The registry's `marrow` item was not added to an app of its own with shadcn's command.
- A page a browser keeps alive and gives back (the back/forward cache) reads the tasks again; no test does that.