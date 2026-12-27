# MarrowKit on the web

The web side is a shadcn registry of React components on UI SDK. Their look is Tailwind 4 by
default, from generated tokens; an app without Tailwind uses the same components with one plain
stylesheet compiled from their classes. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

## What does the web's work

Pinned: React 19.3, `@ui-sdk/react` 0.1.0-beta.26 (Apache-2.0), `@tanstack/react-router`
1.172, `@tanstack/react-start` 1.170 on Vite 8, Tailwind 4.3, `geist` 1.10 (fonts, OFL-1.1),
shadcn CLI 4.24 (MIT).

| Need | Done by | Ours |
|---|---|---|
| Focus, keyboard, ARIA, layers, dismissal, positioning | UI SDK parts | nothing |
| URLs, links, params, guards, history, scroll | TanStack Router | the route files |
| SSR, prerender, the server | TanStack Start | one line of config |
| Server data, caching | TanStack Query | nothing |
| Classes, variants, merging an override | Tailwind, shadcn's `cn` (tailwind-merge) | the class strings |
| Installing and owning components | shadcn CLI, GitHub registry | `registry.json` |
| Fonts | `geist`: Geist, Geist Mono, Geist Pixel | nothing |

Not ours, because a library does it: positioning, focus trap, roving focus, router, a store beyond
`useSyncExternalStore`, a toast queue (`createToaster`), confirm state (`createConfirm`), a virtual
list (`createVirtualizer`).

## A component: structure, and its look in one object

```tsx
import { Button as Base } from "@ui-sdk/react/button"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

// The look, and only the look. Swap this object and nothing below changes.
const look = {
  root: "mk notch inline-flex items-center justify-center gap-(--mk-space-3) font-mk font-medium ...",
  spinner: "spinner hidden in-data-pending:inline-block",
  variant: {
    primary: "text-mk-button-fg [--mk-fill:var(--mk-color-button)] hover:[--mk-fill:var(--mk-color-button-hover)] ...",
    outline: "text-mk-fg [--mk-edge:var(--mk-color-hairline-hover)] hover:[--mk-fill:var(--mk-color-accent)] ...",
    ghost: "...",
    destructive: "...",
  },
  size: { default: "min-h-(--mk-h-control) px-(--mk-space-5) ...", sm: "...", icon: "...", "icon-sm": "..." },
}

type Props = ComponentProps<typeof Base> & { className?: string; children?: ReactNode; variant?: keyof typeof look.variant; size?: keyof typeof look.size; chosen?: boolean }

/** A button; a link that looks like one with `render={<Link to="..." />}`. An icon size needs an `aria-label`.
    `chosen` is for one of several side by side: a button is heard as pressed or not, a link as the current page. */
function Button({ variant = "primary", size = "default", chosen, className, children, ...props }: Props) {
  return (
    <Base
      data-variant={variant}
      data-size={size}
      data-chosen={chosen || undefined}
      {...(props.render ? { "aria-current": chosen ? "page" : undefined } : { "aria-pressed": chosen })}
      className={cn(look.root, look.variant[variant], look.size[size], className)}
      {...props}
    >
      <span className={look.spinner} />
      {children}
    </Base>
  )
}

export { Button }
```

Every component has this shape, and no more machinery than a shadcn user has seen: a plain object
(no `cva`, no theme provider, no style props), UI SDK's part underneath, `cn`, `className` passed
through. What is fixed for every component, so that the look can be replaced without reading the rest:

- the look is the one object named `look`, a key a part (`root`, `label`, `thumb`) and, where there
  are any, `variant` and `size`;
- the root carries `data-variant` and `data-size` where there are any, and `data-slot`, which is UI SDK's
  own where its part is the root; UI SDK adds the states
  (`data-checked`, `data-disabled`, `data-open`, `data-starting-style`), so a look written as plain
  CSS has everything to select on without touching the component;
- no class name appears outside `look`.

Names in Tailwind are under `mk-`: colours are `text-mk-fg`, `bg-mk-surface`; faces `font-mk`; sizes
come straight from the tokens as `text-(length:--mk-text-sm)`. This was changed after trying the
kit in a project made by `shadcn init`: shadcn's theme already has `--color-accent`, `--color-muted`,
`--color-input` and `--color-destructive`, and unprefixed names of ours replaced them for the app's
other components. Sizes are not theme keys at all, because tailwind-merge takes an unknown
`text-*` for a colour and would drop a custom size next to a colour (checked: with these names it
keeps both, and `cn("h-7 px-3", "h-10")` gives `px-3 h-10`).

## Without Tailwind

One source for the look, nothing kept twice: the gate runs Tailwind once over the registry's own
components (`styles/plain.entry.css`: Tailwind's theme and utilities without its preflight, our
`marrowkit.css`, `@source "../ui"`, and every mark, since an app picks its own) and commits the result wrapped in a layer as
`styles/marrowkit.plain.css`. An app with no Tailwind imports that file and uses the components
exactly as they are. No build step of ours runs in the app; it is a CSS file, so it works in any
bundler or with none.

Measured on the prototype's tasks example built both ways, same components, same generated screens:

| | With Tailwind | Without |
|---|---|---|
| Screenshots (dark, light, one task, forced colours) | | identical to the pixel, all four |
| CSS in the app | 39 KB, 8.4 KB gzip (a bare Vite app after `shadcn init` and one button) | 27.5 KB, 5.5 KB gzip |
| of which the tokens (colours, sizes, 40-odd glyph masks) | 18 KB, 3.0 KB gzip | the same |
| Tailwind in `package.json` | yes | no |
| The page outside the kit | reset by Tailwind's preflight, the app's own choice | untouched: a bare `<button>` keeps its 2px outset border, an `<h2>` its margin and size |

What it is like, honestly. Good: it covers every component the registry has, automatically, and
cannot drift from the default look. The class names in the DOM are Tailwind's (`inline-flex`,
`h-7`), which nobody reads and which are all inside `@layer marrowkit`, so an app's own `.flex` wins
over ours rather than the reverse. Costs: it defines a few of Tailwind's variables on `:root`
(`--spacing`, `--font-weight-medium`, `--default-transition-duration`), which an app with the same
names would see; it holds every component's CSS whether used or not (5.4 KB gzip for eight
components in the prototype; about 63 KB, 9.5 KB gzip, for the first version's whole kit, 3 KB of it tokens); and a person who wants to *read* the look as CSS reads
utilities. For that person there is the swap.

### Rewriting one component's look by hand

In `examples/plain` the button's `look` is replaced and nothing else in the file:

```tsx
import "./button.css"

const look = {
  root: "my-button",
  spinner: "spinner",
  variant: { primary: "", outline: "", ghost: "", destructive: "" },
  size: { default: "", sm: "", icon: "", "icon-sm": "" },
}
```

```css
.my-button {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--mk-space-3); box-sizing: border-box;
  min-height: var(--mk-h-control); padding: 4px var(--mk-space-6); border: 1px solid transparent; border-radius: 999px;
  background: none; color: var(--mk-color-fg); font: 500 var(--mk-text-sm) / 16px Georgia, serif;
}
.my-button:focus-visible { outline: 2px solid var(--mk-color-focus); outline-offset: 2px; }
.my-button:not([data-pending]) > .spinner { display: none; }
.my-button[data-size="sm"] { min-height: var(--mk-h-sm); padding: 2px var(--mk-space-5); }
.my-button[data-size^="icon"] { aspect-ratio: 1; padding: 0; }
.my-button[data-variant="primary"] { background: var(--mk-color-button); color: var(--mk-color-button-fg); }
.my-button[data-variant="outline"] { border-color: var(--mk-color-hairline-hover); }
.my-button[data-variant="destructive"] { border-color: currentColor; color: var(--mk-color-destructive); }
.my-button[data-variant="ghost"]:hover, .my-button[data-variant="outline"]:hover { background: var(--mk-color-accent); }
.my-button[data-disabled] { opacity: var(--mk-dim); }
```

The stylesheet is imported by the component, so it is split with it and server-rendered pages link
it. A test there holds the rest of the file to the registry's. CSS modules work the same
way (`root: s.button`); plain CSS with the data attributes is shown because it needs no bundler
feature and the selectors are the ones a person overriding from outside would write anyway.
The hand-written look is an example on one component, not a second kit: the other thirteen are
not rewritten, and the gate does not hold a hand-written look to the default's pixels.

## Beside other styles

- **Nothing of ours selects an element.** No `*`, `body`, `button` or `:root` rule but custom
  properties. What a kit element needs of a reset is the class `mk` on that element
  (`:where(.mk)`: box-sizing, margin, padding, border, background, font, colour), which repeats
  Tailwind's preflight where there is one and stands in for it where there is none. The kit's
  paper, ink and face on a page are opt-in: `class="mk-page"` on `<body>`.
- **Layers.** With Tailwind, our rules are Tailwind's utilities and its `base` layer, so an app's
  utilities and ours are peers and `cn` settles a clash in favour of the caller's `className`.
  Without it, everything is in `@layer marrowkit`: any style of the app's that is in no layer wins
  whatever its specificity, and an app with layers of its own puts ours first
  (`@layer ui-sdk, marrowkit, app;`). UI SDK's own `layer.css` declares `ui-sdk` below everything.
- **CSS modules, or any other CSS.** The components take `className`; a module's class is in no
  layer, so it wins.

## Changing one button

```tsx
<Button className="h-10">Save</Button>                     // Tailwind: taller than the look's least height
<Button className="tall">Save</Button>                     // any CSS:  .tall { height: 40px; --mk-fill: #c81e1e }
```

Both were run: 28px became 40px. For every primary button at once:
`[data-slot="button"][data-variant="primary"] { --mk-fill: ... }` in the app's CSS, or edit the `look`
object, since the file is the app's.

## Themes, motion, contrast

- **Dark and light.** `data-theme="dark"` or `"light"` on `<html>`, or on any element for its subtree
  (a light card in a dark page); with no attribute, the system's preference. Each block also sets
  `color-scheme`, so scrollbars and form controls follow. A choice the person made is kept with UI SDK's
  `createPreference` (`attribute: "data-theme"`, a storage) and its `<Preferences>` in `<body>`, which writes
  the attribute before the first paint; `<html>` takes `suppressHydrationWarning`. `web/gallery/src/theme.ts`
  is the whole of it.
- **Motion.** What the pointer opens (a menu, a dialog, a toast) fades in rising `--mk-rise` from its
  place over `--mk-fade`, and fades out where it is; what a key opens is there at once (the variant
  `mk-keyed`); a switch's knob and a tab's fill slide in `--mk-slide`; hover and typing do not move; a
  press drops a button's label one cell. Reduce Motion keeps the fades, takes the travel to nothing and
  holds the spinner and the marching bar still.
- **Not generated yet.** `--mk-fade`, `--mk-rise`, `--mk-slide`, `--mk-ease-out` and four bitmaps (dash,
  info, spin, march) are in one block at the top of `marrowkit.css`, under `:where(:root)`, so the
  generated ones win as `tokens.css` gets them and the block is then deleted.
- **Forced colours.** A notched box paints its border and fill as backgrounds, which forced colours
  remove; under `forced-colors: active` the notch gives way to a real one-pixel border in
  `ButtonText` (`GrayText` when disabled) and marks are drawn in `CanvasText`. The prototype's checked
  box had no mark there because it had none anywhere: Tailwind's `--value(--mk-glyph-*)` reads theme
  keys only, so `mark-*` wrote no CSS. `plain.mjs` now writes `marks.css`, the bitmaps as theme keys.
- **Touch.** Under `pointer: coarse` the controls' heights are 36 and 44 px, and a field's text 16 px.
- **Focus.** `:focus-visible` on kit elements only, one pixel in `--mk-color-focus`, outside the
  notch because the element itself is never clipped.

## The look itself

- **Tokens.** `marrow tokens` reads `desktop/kit/theme.blood`, `pixel.blood` and `motion.blood` and writes
  `--mk-color-*`, `--mk-space-*`, `--mk-text-*`, `--mk-h-*`, durations and steps. Blood's `ui` blends
  translucent inks in linear light and a browser in sRGB, so an ink with alpha is converted to the
  alpha that gives the same result over the page's paper.
- **Notched corners.** The utility `notch`: two pseudo-elements, the fill and over it the edge, each
  clipped by a stepped `clip-path: polygon()` and coloured by `--mk-fill` and `--mk-edge`, which variants
  and states set. The edge is a ring (an even-odd polygon), so an outline button shows what is under
  it. Every notched box starts both clear, by a rule of no weight, so a card's fill is not its buttons'. (Registering them as not inherited says the same, but Safari then painted some boxes with no fill or edge.)
- **Pixel marks.** Each `GLYPH_*` bitmap becomes `--mk-glyph-<name>`, a data-URI SVG of its cells;
  `mark-<name>` draws it as a CSS mask in `currentColor`. After `tokens.css` changes, `pnpm run plain` in
  `web/` writes `marks.css` and the plain stylesheet again; the gate fails on a stale one.
- **Dither.** The utility `dither`, a generated two-cell pattern.
- **Type.** Geist, Geist Mono and Geist Pixel from `geist`.

Licences: UI SDK, TanStack, Tailwind, `geist` and shadcn's CLI are dependencies, not copies, and no
component file started from shadcn's; the compiled stylesheet keeps Tailwind's MIT banner. The makers' logos are not in the
registry, and a gate step fails on a file there that names one.

## Installing, as tried (shadcn 4.24.1)

With Tailwind:

```
npx shadcn@latest init --base ui-sdk --preset nova
npx shadcn@latest add <registry>/marrowkit <registry>/button <registry>/layout
```

`init` wrote `components.json`, `lib/utils.ts` and shadcn's theme; `add` wrote `styles/tokens.css`,
`styles/marrowkit.css` and the components, installed `@ui-sdk/react` and `geist`, and put
`@import "./styles/marrowkit.css";` into the app's stylesheet by itself (the item's `css` field).
The app built and showed the buttons. Without `--preset`, `init` stops at a question.

Without Tailwind: `init` refuses ("No Tailwind CSS configuration found … Install Tailwind CSS then
try again"). `add` does not check, so the smallest honest way is one file by hand and the same
command:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york", "rsc": false, "tsx": true,
  "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral", "cssVariables": true },
  "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" }
}
```

```
npx shadcn@latest add <registry>/marrowkit-plain <registry>/button <registry>/layout
```

It wrote `styles/marrowkit.plain.css`, `lib/utils.ts` (a `cn` that only joins: there is nothing to
merge) and the components, installed `@ui-sdk/react` and `geist`, and left the app's CSS alone. The
app then imports two files once, `@ui-sdk/core/layer.css` and `./styles/marrowkit.plain.css`. Built
and shown in a project with no Tailwind in `package.json`. For someone who will not use the shadcn
CLI at all, the same files are in `web/registry/` to copy, and the README says which.

`<registry>` was a local build of the registry served over HTTP (`shadcn build`, then item URLs);
in the repository it is `letstri/marrowkit`. No command of our own is needed.

## Ours, measured in the prototype (the tasks example)

| File | Before | Now | Kind |
|---|---|---|---|
| `styles/marrowkit.css` | 74 | 83 | hand-written, once for every app |
| `styles/tokens.css` | 220 lines, 12 KB | 235 lines, 18 KB, 3.0 KB gzip | generated (the dark colours are now written twice, for the system and for the attribute) |
| `styles/marrowkit.plain.css` | none | 29.6 KB, 5.4 KB gzip, tokens included | generated |
| the same seven components | 132 | 153 | hand-written, once; the growth is the `look` object and the data attributes |
| `layout.tsx`, `title.tsx` | none | 27, 10 | hand-written, once |
| `screens/screens.tsx` | 57, with Tailwind classes | 59, with none | generated |
| `marrow/core.ts`, `types.ts`, `react.ts` | 71, 32, 11 | the same | generated, generated, hand-written |
| `router.tsx`, `__root.tsx`, two route files | 94 | 95 | the app's shell |
| CSS the page loads, gzip | 6.8 KB | 5.5 KB without Tailwind | |

Client JavaScript, gzip: 155.5 KB before; the same without Tailwind; 164.5 KB with it, the 9 KB
being tailwind-merge inside shadcn's `cn`, which the Tailwind path needs so that a caller's class
beats the look's. React, Router and Start are 101 KB of it, UI SDK's chunk for five primitives 44 KB,
ours about 6 KB; the core is 41.7 KB of wasm.

The kit as built is 17 component files, 544 lines, 11 to 63 each; `marrowkit.css` is 156 lines.

As the example is now, a person writes for the site: `client.tsx` 3 lines, `router.tsx` 13, `tasks.ts` 48 (the store,
the tabs, the effects), `__root.tsx` 35, `{-$show}.tsx` 20, `tasks.$id.tsx` 22, `app.css` 7, shadcn's `utils.ts` 7,
`routes.marrow` 11 and `vite.config.ts` 37: 203, beside a core of 173 and screens of 50 that the desktop has too. Generated:
`core.ts` 95, `types.ts` 62, `screens.tsx` 128. The kit's own for it: `react.ts` 20, `start.tsx` 23, `vite.ts` 62.

What `/` loads, bytes and gzip: HTML 7.6 KB, 2.2; CSS 54 KB, 10.0; JavaScript 499 KB, 164.6; the core 107 KB, 40.8.
Fonts are beside that. With a thousand tasks a letter typed shows in 50 to 110 ms, a task added in 60 to 145 ms and
a filter in 70 to 115 ms, by browser; every row is drawn, and nothing is windowed.

## React first

React 19, alone. UI SDK's React adapter is its widest (56 components) and needs React 19; its
Solid adapter is for Solid 2 only; TanStack Start for Solid is not at parity; shadcn's CLI and its
`ui-sdk` base are React; and it is what the owner ships daily. Solid is a second target of the
translator later, with a second set of component files, when a project needs it.

## Every kit component and its web counterpart

| `desktop/kit` | Web | Stands on (UI SDK) | First version |
|---|---|---|---|
| `button` (4 kinds, 4 sizes) | `button.tsx` | Button; a link through `render={<Link/>}` | yes |
| `check`: checkbox | `checkbox.tsx` | Checkbox | yes |
| `check`: switch | `switch.tsx` | Switch | yes |
| `check`: radio_group | `radio-group.tsx` | RadioGroup | yes |
| `field`: text_field | `text-field.tsx` | Input: InputGroup, InputClear | yes |
| `form`: labelled | `field.tsx` | Field (label, description, error) | yes |
| `form`: progress | `progress.tsx` | Progress | yes |
| `form`: badge | `badge.tsx` | none: a `<span>` has no behaviour | yes |
| `form`: empty_state | `empty-state.tsx` | none: text | yes |
| `form`: rule | `<hr className="mk-rule">` | none | yes (a class) |
| `alert` | `alert.tsx` | none: a `<div>`, `role="status"`, or `"alert"` when destructive | yes |
| `dialog` | `dialog.tsx` | Dialog, AlertDialog, `createConfirm` | yes |
| `toast` | `toaster.tsx` | Toast, `toast()` | yes |
| `tabs` (plain) | `tabs.tsx` | Tabs | yes |
| `list` (a menu's rows, sections) | `menu.tsx` | Menu, with its context trigger and typeahead | yes |
| rows, columns, spacers (`ui`'s own) | `layout.tsx`: Row, Col, Spacer | none | yes |
| `page`: title | `title.tsx` | none: an `<h1>` that takes focus from code | yes |
| `page`: page, list, item | `page.tsx`: Page, List, Item | none | yes |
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

A web component's props are the kit's names in the web's spelling, fixed here so the translator
and the kit can be written side by side: `variant` and `size` are the lower-case kit enum
(`"primary" | "outline" | "ghost" | "destructive"`; `"default" | "sm" | "icon" | "icon-sm"`), a label
is `children`, a control with no message is `disabled`, a checkbox takes `checked` and
`onCheckedChange` (`checked` is also `"indeterminate"`), a field `value`, `onValueChange` and `onEnter`;
`Row` and `Col` take `gap` (the number of the kit's `SPACE_n`), `align`, `fill`, `as` and, on the web only,
`wrap`. Their defaults are the desktop's (`ui.Box`): `align="start"` and `fill`; `w: .Hug` is `fill={false}`,
and `align` is `"start" | "center" | "end" | "baseline"`.

What the shared screens need beyond a prop each:

- **The page.** `<Page>` is the kit's `page`: a `<main>` with a column 480 px at most, centred, `SPACE_4`
  between its parts. The document scrolls, so Page Down, End and the Router's scroll restoration are the
  browser's, and there are no fades at the edges.
- **The keyboard after a new screen.** A `Page` that takes another's place puts the keyboard on its
  `Title`, else on its first control; not on the first page of all, nor out of a field that stayed. The
  Router moves no focus and UI SDK has nothing for it, so these lines are ours. A route that keeps its
  component keeps its `Page`: another filter is not another screen. One route that shows two screens
  (`/tasks/$id`) gives each its key, `<Page key={id}>`.
- **A field's name** is its `aria-label` or the `Field` round it; with neither, the browser goes by its
  placeholder, as the desktop's does.
- **The one chosen.** `chosen` on a `Button`, the kit's `State.chosen`, keeps the pressed fill. On a link
  (`render={<Link />}`) it is heard as `aria-current="page"`, on a button as `aria-pressed`. The desktop says
  a radio button; here that role would promise arrow keys, and a choice with arrow keys is `RadioGroup`.
  The Router marks a link by itself too, by the start of the address, so give each
  `activeOptions={{ exact: true }}`: `/` is also the start of `/open`.
- **A list** is `<List aria-label="…">` with an `<Item>` a row, both in `page.tsx`: `<ul role="list">`, since
  Safari reads a list with no markers as none. An item is never itself a control.

## The registry

`registry.json` at the repository's root, items pointing into `web/registry/`:

- `marrowkit` (`registry:style`): `tokens.css`, `marks.css`, `marrowkit.css`, the dependencies, and
  `css: { "@import \"./styles/marrowkit.css\"": {} }`.
- `marrowkit-plain` (`registry:item`): `marrowkit.plain.css` and the joining `lib/utils.ts`.
- `marrow` (`registry:item`): what an app with a core of Blood adds, `react.ts`, `start.tsx` and `vite.ts` under `src/marrow/`.
- one `registry:ui` item a component. `dialog` and `toaster` are drawn with `button` and name it whole
  (`letstri/marrowkit/button`), since shadcn takes a bare name for its own registry's.

A component does not depend on either base item, so the same `button` installs on both paths; the
README says to add one base first. No binary files: marks and dither are CSS. A tag in the address
(`#v0.1.0`) pins a version. `sh check.sh installs` adds every item on both paths, with that name turned to
the local server, type-checks and builds the app, and measures the button on its page.

## The core in a web app

`marrow bind` writes `core.ts`: the module is compiled once (`await loadCore()`; the browser streams
`core.wasm`, the server has it inside its own bundle, by Vite's `?url&inline`, since a prerender could
not otherwise find it), and `class Core` has `send(msg: Msg)`, a typed getter for each view model,
`subscribe` and `onEffect`. View models are cached by call until the next message, so React sees
stable objects. A call costs microseconds (3.3 µs for the list in Node).

A `Core` belongs to a router: `getRouter()` makes one, so the server has one a request. The page the server sent is
painted first; `start()` (`marrow/start.tsx`, all of the app's `client.tsx`) brings the core in and only then
hydrates. When the core does not come the page stays, readable and with its links working, under an alert with Try
again. It asks for the core again and then loads the page anew, since React hears no events on a document in which
another root was drawn first.

The core is not preloaded by a link: WebKit does not take the preloaded one for the one fetched, and downloads both.

State the server has crosses to the browser through the Router's `dehydrate` and `hydrate` as a `Loaded` message.
The example's server has none: the tasks are the browser's. So its view models say `ready`, false until the tasks have
come, and the page that is sent says neither how many there are nor that there are none; the first screen reads them in
an effect of its own, not the root's, which runs before the screens below it are hydrated. The URL is the
Router's: a route reads the view model its address names (`core.list(show)`), so a preload changes
nothing on the page being shown. The example has no redirect: an address that is none of its own is answered with 404
and says so (`notFound()` in `beforeLoad`), and a task this browser has not is said by its number, since only the
browser can know.

### The tasks of the example

They are in `localStorage`, by UI SDK's `createLocalStorage`. What is there and is not a list of tasks is said and never
written over; a browser that keeps nothing, or has no more room, says so; the page works on in memory. Two tabs hear
each other: a save in one is read by the others at once, and a tab given back by the back/forward cache reads anew. A
save writes the whole list, so if two tabs change it within the same few milliseconds, before either has heard, the
later one counts.

### The hydration error, found

The prerendered page failed to hydrate (React 418) in production builds. With a development build
of React the differing node was the route's whole content: the server had rendered the list and
the browser rendered nothing in its place. The browser's match for `/` was `pending` with `ssr:
false`; the HTML's dehydrated match was `{"show":"done"}`. The cause: `crawlLinks` follows the
filter links `/?show=open` and `/?show=done`, and a static file has no query, so all three
addresses were written to the one `index.html`, the last one winning; the page at `/` then carried
another address's match ids, the Router found none for its own, and started the route from
nothing. It was neither how the wasm was loaded nor code splitting.

Two things follow, and the example takes both. A screen that is prerendered must differ from
another by its *path*: the example's filter becomes `/`, `/open`, `/done`. And the prerender skips
anything with a query (`prerender: { filter: ({ path }) => !path.includes("?") }`), so a stray link
cannot overwrite a page. With the filter in place the page at `/` hydrates with no error in a
production build. A static host must also answer an address that was not prerendered with the
SPA shell or a 404, never with another page's HTML.

One smaller cause found on the way: a stylesheet imported with `?url` gets a different hash in the
client and server builds, and the link in the HTML then points at nothing; import it plainly.

## Browser tests

Playwright, in Chromium, WebKit and Firefox, on the gallery and the example, no extra libraries:

- **SSR:** with JavaScript off, each page's text and every link's `href` are present.
- **Keyboard:** Tab reaches every control once and in order; Space and Enter act; Escape closes the
  innermost layer and focus returns to its opener; arrows move in menus, tabs and radio groups.
- **Focus:** the ring shows after a key and not after a press; it is not clipped by a notch.
- **Accessibility:** `ariaSnapshot()` of each gallery section against a committed snapshot.
- **The example:** its addresses, prerendered files and links; the filter keeps focus and what is typed; the store kept,
  damaged, refused and full; two tabs; a core that does not come; all of it by keyboard; its accessibility tree; both
  schemes, Reduce Motion, 375 and 1280 px, long titles, a thousand tasks. A second file runs the dev server on a copy,
  saves a screen and the core, and has `marrow` refuse one.
- **Look:** screenshots of the gallery in both themes against committed ones; **and the gallery
  built without Tailwind must give the same screenshots**, which is what keeps the plain
  stylesheet honest.
- **Beside others:** on the no-Tailwind build, a bare `<button>` and `<h2>` added to the page keep
  the browser's own styles; a class of the app's changes one button's height.
- **Themes and preferences:** `data-theme` on the page and on a subtree, the system's scheme with no
  attribute, a kept theme before any script, Reduce Motion (travel gone, the fade kept), forced colours (every control outlined, a
  checked box marked).
- **Room:** 320 px wide with nothing off the side (a page at 400%), right to left, a finger's targets.
- **Console:** no error or warning on any page.

The gallery's are 39 tests in `web/tests/gallery.spec.ts`, the plain example's 4, the site's 24. Two are not run in one
browser each: forced colours in WebKit, which has none, and touch in Firefox, for which Playwright has
none. The committed pictures were taken on macOS; another system draws type differently and takes its
own. The two builds are compared with each other, so that test holds anywhere; a pixel may be two steps
of 255 off, which is WebKit's own rounding of the dither from one drawing to the next.

## When UI SDK changes

It published 22 betas in five weeks with one change marked breaking. Each of our components touches
it in one file, so a rename is one edit a component; the exact version is pinned; the browser tests
are what say an upgrade is safe. The translator writes our components' props, never UI SDK's, so
generated screens do not change.
