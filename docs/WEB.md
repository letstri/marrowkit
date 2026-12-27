# MarrowKit on the web

The web side is a shadcn registry of React components on UI SDK, styled with Tailwind 4 from
generated tokens, plus what `marrow` writes into an app. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

## What does the web's work

Pinned in the prototype: React 19.3, `@ui-sdk/react` 0.1.0-beta.26 (Apache-2.0), `@tanstack/react-router`
1.172, `@tanstack/react-start` 1.170 on Vite 8, Tailwind 4.3, `geist` 1.10 (fonts, OFL-1.1),
shadcn CLI 4.24 (MIT).

| Need | Done by | Ours |
|---|---|---|
| Focus, keyboard, ARIA, layers, dismissal, positioning | UI SDK parts | nothing |
| URLs, links, params, search, guards, history, scroll | TanStack Router | the route files |
| SSR, prerender, the server | TanStack Start (`prerender: { enabled, crawlLinks }`) | one line of config |
| Server data, caching | TanStack Query | nothing |
| Classes, variants | Tailwind; state through UI SDK's `data-*` attributes | the class strings |
| Installing and owning components | shadcn CLI, GitHub registry | `registry.json` |
| Fonts | `geist`: Geist, Geist Mono, Geist Pixel | nothing |
| Class merging | `clsx` + `tailwind-merge` (what shadcn's `cn` is) | nothing |

Lines of ours a library already does were looked for in the prototype and dropped: no positioning,
no focus trap, no roving focus, no router, no store beyond `useSyncExternalStore`, no toast queue
(UI SDK's `createToaster`), no confirm dialog state (`createConfirm`), no virtual list
(`createVirtualizer`). What remains ours is measured below.

## Ours, measured (the tasks example)

| File | Lines | Kind |
|---|---|---|
| `styles/marrowkit.css` | 74 | hand-written, once for every app |
| `styles/tokens.css` | 220 | generated |
| 7 components (button 28, text-field 22, checkbox 19, switch 19, toaster 16, badge 15, empty-state 13) | 132 | hand-written, once |
| `marrow/react.ts` | 11 | hand-written, once |
| `marrow/core.ts` (binding) | 71 | generated (hand-written in the prototype) |
| `marrow/types.ts` | 32 | generated |
| `screens/screens.tsx` | 57 | generated |
| `router.tsx`, `__root.tsx`, two route files | 94 | the app's shell, hand-written |

Client download, gzip: JS 155.5 KB, of which React, Router and Start are 101 KB, the UI SDK chunk
for five primitives 44 KB, and everything of ours about 6 KB; the core 41.7 KB of wasm; CSS 6.8 KB.

## React first

React 19, alone. UI SDK's React adapter is its widest (56 components) and needs React 19; its
Solid adapter is for Solid 2 only; TanStack Start for Solid is not at parity; shadcn's CLI and its
`ui-sdk` base are React; and it is what the owner ships daily. Solid is not lost: the translator
emits TSX from a table, and Solid's TSX differs in a handful of spellings (`class`, `<For>`, signals
read as calls), so it is a second target later, with a second set of component files, when there
is a project that needs it.

## The look

Recognisably the same kit, by CSS and generated assets, with no image files:

- **Tokens.** `marrow tokens` reads `desktop/kit/theme.blood`, `pixel.blood` and `motion.blood` and writes
  `--mk-color-*` for `.dark` and `.light`, `--mk-space-*`, `--mk-text-*`, `--mk-h-*`, durations and steps.
  Blood's `ui` blends translucent inks in linear light and a browser in sRGB, so an ink with alpha is
  converted to the alpha that gives the same result over the page's paper (accent 0.103 becomes
  0.05). Colours and sizes share no names: the prototype emitted `hairline` twice, hence the
  `color-`, `space-` prefixes.
- **Notched corners.** A Tailwind utility `notch`: two pseudo-elements, an edge layer and a fill
  layer, each clipped by a stepped `clip-path: polygon()` of `--mk-cell` steps (two cells off the
  edge row, one off the next, as `pixel.blood` says), coloured by `--edge` and `--fill`, which variants
  and states set. The element itself is not clipped, so the focus outline shows whole.
- **Pixel marks.** Each `GLYPH_*` bitmap becomes `--mk-glyph-<name>`, a data-URI SVG of its cells,
  with its width and height; the utility `mark-<name>` draws it as a CSS mask in `currentColor`, so a
  mark takes its ink and dims with its control.
- **Dither.** A utility `dither`: a mask of a generated two-cell pattern, for the disabled look and drop shades.
- **Type.** Geist, Geist Mono and Geist Pixel from `geist`, with tabular figures where the kit has them.
- **Themes.** `.dark` and `.light` on `<html>`; with neither, `prefers-color-scheme`.

Licences: UI SDK, TanStack, Tailwind and shadcn's CLI are dependencies, not copies. Any component
file started from shadcn's `ui-sdk` base (MIT) is named in `web/THIRD_PARTY_NOTICES.md`, with Geist's
OFL. The makers' logos are not in the registry, and a gate step fails on a file there that names one.

## Every kit component and its web counterpart

| `desktop/kit` | Web | Stands on (UI SDK) | First version |
|---|---|---|---|
| `button` (4 kinds, 4 sizes) | `button.tsx` | Button; a link through `render={<Link/>}` | yes |
| `check`: checkbox | `checkbox.tsx` | Checkbox | yes |
| `check`: switch | `switch.tsx` | Switch | yes |
| `check`: radio_group | `radio-group.tsx` | RadioGroup | yes |
| `field`: text_field | `text-field.tsx` | Input | yes |
| `form`: labelled | `field.tsx` | Field (label, description, error) | yes |
| `form`: progress | `progress.tsx` | Progress | yes |
| `form`: badge | `badge.tsx` | none: a `<span>` has no behaviour | yes |
| `form`: empty_state | `empty-state.tsx` | none: text | yes |
| `form`: rule | `<hr>` with a class | none | yes (a class) |
| `alert` | `alert.tsx` | none: `role="alert"` on a `<div>` | yes |
| `dialog` | `dialog.tsx` | Dialog, AlertDialog, `createConfirm` | yes |
| `toast` | `toaster.tsx` | Toast, `createToaster` | yes |
| `tabs` (plain) | `tabs.tsx` | Tabs | yes |
| `list` (a menu's rows, sections) | `menu.tsx` | Menu, with its context trigger and typeahead | yes |
| `panel` | `popover.tsx` | Popover | later |
| `tile` | `tiles.tsx` | RadioGroup, SegmentedControl | later |
| `chip` | `chip.tsx` | none; Button when it presses | later |
| `notice` | `notice.tsx` | none: `role="status"` | later |
| `row` | a list item's classes | Listbox's item, when it selects | later |
| `list` with a search field | `command.tsx` | Command or Combobox | later |
| `suspense` | `pending.tsx` | none: React Suspense and the Router's `pendingMs`, `pendingMinMs`, `errorComponent` | later |
| `sheet` (table) | `<table>` with classes | none; sorting later is TanStack Table's | later |
| `viewer` | `viewer.tsx` | Dialog and `createViewport` (pan, zoom) | later |
| `shown` (file chips, audio row) | `<audio>`, Slider | Slider | later |
| `ask` | `ask.tsx` | RadioGroup with roving focus | later |
| `tabs` that close and drag | | Tabs and `createReorder` | later |
| `inline` (runs, links, selection) | nothing | the browser's text | never |
| `marks`, `pixel`, `theme`, `motion` | `tokens.css`, `marrowkit.css` | | yes |
| docking (`prim`) | splits | Resizable; tab groups are ours | later |

A web component's props are the kit's names in the web's spelling, and are fixed here so the
translator and the kit can be written side by side: `variant` and `size` are the lower-case kit enum
(`"primary" | "outline" | "ghost" | "destructive"`; `"default" | "sm" | "icon" | "icon-sm"`), a label
is `children`, a control with no message is `disabled`, a checkbox takes `checked` and
`onCheckedChange`, a field `value`, `onValueChange` and `onEnter`, and every root carries `data-slot`.

## The registry

`registry.json` at the repository's root, items pointing into `web/registry/`. One item of type
`registry:base` named `marrowkit` carries the dependencies, the two CSS files, the fonts and `cn`; one
`registry:ui` item a component, depending on `letstri/marrowkit/marrowkit` by its full name (same-repo
dependencies need it). `marrow/react.ts` is a `registry:lib` item. No binary files: marks and dither
are CSS. A tag in the address (`#v0.1.0`) pins a version.

## The core in a web app

`marrow bind` writes `core.ts`: the module is compiled once (top-level `await`; the browser streams
`core.wasm`, the server reads it from inside its bundle as base64, which Vite could not otherwise
find at prerender), and `class Core` has `send(msg: Msg)`, a typed getter for each view model,
`subscribe` and `onEffect`. View models are cached by call until the next message, so React sees
stable objects. A call costs microseconds (3.3 µs for the list in Node).

A `Core` belongs to a router: `getRouter()` makes one, so the server has one a request. State crosses
to the browser through the Router's `dehydrate` and `hydrate` as a `Loaded` message. The URL is the
Router's: a loader sends the core what the address says (`Show`), a guard reads a view model in
`beforeLoad` and redirects.

Open: the prerendered pages hydrate with a recoverable mismatch in production builds (React 418,
at the route's Suspense boundary; the dev server's SSR is clean; the page then works). It is not
the wasm's top-level `await` (removing it changed nothing) and one confirmed half was importing the
stylesheet with `?url`, whose hash differed between the two builds; import it plainly. Direction 5
finds the rest; its gate is zero console errors.

Also learned: pages that differ only by a search parameter prerender to one file, so a filter that
must be its own static page is a path parameter.

## Browser tests

Playwright, in Chromium, WebKit and Firefox, on the gallery and the example, no extra libraries:

- **SSR:** with JavaScript off, each page's text and every link's `href` are present.
- **Keyboard:** Tab reaches every control once and in order; Space and Enter act; Escape closes the
  innermost layer and focus returns to its opener; arrows move in menus, tabs and radio groups.
- **Focus:** the ring shows after a key and not after a press (`:focus-visible`); it is not clipped by a notch.
- **Accessibility:** `ariaSnapshot()` of each gallery section against a committed snapshot: names, roles, states.
- **Behaviour (example):** type and Enter adds; the toast is announced; a filter link changes the
  URL and the list; a row's link opens its page; Back returns; an unknown id redirects.
- **Look:** screenshots of the gallery in both themes against committed ones.
- **Console:** no error or warning on any page.

The prototype ran the SSR, keyboard, behaviour and accessibility checks above on the example and passed
them, apart from the console item.

## When UI SDK changes

It published 22 betas in five weeks with one change marked breaking. Each of our components touches
it in one file, so a rename is one edit a component; the exact version is pinned; the browser tests
are what say an upgrade is safe. The translator writes our components' props, never UI SDK's, so
generated screens do not change.
