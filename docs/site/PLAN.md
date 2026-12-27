# The documentation site: plan

For the implementer who builds it and for the owner who decides. It was designed and prototyped
on the branch `docs-site`; the prototype's source is in [prototype/](prototype/README.md), its last
state in [pictures/](pictures), and the drafted texts in [drafts/](drafts). Everything under
"proved" was run; everything else is a plan and says so.

## 1. The idea

**The site is a specimen sheet.** MarrowKit's claim is that one screen, written once, is a desktop
app and a web page. A sentence cannot prove that and a video can be faked, so the first screen is
the proof itself: the screen's real source in the middle, the desktop app it compiles to on its
left, the web page `marrow` writes from it on its right, both running, each following the other,
and a line drawn from the source line under the pointer to the control it draws in both.

Everything else on the site is the same sheet, quieter: paper and ink on the kit's pixel grid,
hairlines instead of cards, dither only where a value lies between two inks (the picked line, the
current page), the kit's one blue only on the one primary button, Geist and Geist Mono, and the
pixel face exactly once, in the home page's sentence. No gradient, no glow, no feature cards, no
illustration: what decorates a page is the product on it.

The second half of the idea is that **the site cannot go stale, because it is written by the
source**. Component pages, package pages, the compiler's errors, every code sample and both apps on
the home page are read from files the gate already compiles, and a new gate part fails when a page
is missing, a link is dead or a sample no longer compiles. People write only the prose that
explains.

The compiler, `marrow`, is a part of the kit and lives in this repository for good. The site
gives it a section of its own and never speaks of it as another project.

## 2. What the prototype proved

Two real pages, built with the kit's web half (its components, tokens and marks, TanStack Start,
prerendered to static files), looked at in Chromium, WebKit and Firefox, light and dark, at 375 and
1440 px, and with JavaScript off.

| Claim | How it was checked |
|---|---|
| The desktop app runs in a page | `examples/tasks/app` (core, screens, kit, `ui` layout, `prim` focus, `route`) builds for `wasm32-unknown-unknown` as a module with **no imports**; each input returns a frame that `snap` writes as HTML. 888 KB, 353 KB gzip, about 0.2 ms an input |
| The two apps follow each other | `prototype/act.mjs`, in all three browsers: ticking a task in the desktop app checks it in the web page; typing and Add in the web page adds it on the desktop; typing in the desktop app fills the web field; a filter link in the web page changes its address and the desktop's screen |
| A source line finds its control | Lines are tied to controls by role and name, the way `probe` and Playwright find them; the line under the pointer or the arrow keys is dithered and wired to both |
| It reads with JavaScript off | The desktop pane is a frame prerendered at build, the web pane is the prerendered page, the source is text: `pictures/home-no-javascript-light.png` |
| The kit is enough for the chrome | Bar, buttons, tabs, layout, toasts are the kit's. What it lacks is listed in section 14 |

What the prototype fakes, and the real site must not: the map from source lines to controls is
nine lines written by hand in `gen.mjs` (section 3 says how it becomes automatic); the Button
page's keyboard table is typed; search, Markdown twins and the gate do not exist; two faults of
`snap` are worked round in CSS (section 14, faults 4 and 5).

Three rounds of criticism, as a hard art director would give it, and what changed:

1. *Ordinary and broken.* A two-column hero like any other; the line to the web control ran through
   the page's own text; every link underlined, the buttons too; code indented so deep it wrapped
   three times; the notes under the panes said nothing a stranger could follow. Redone: the lede on
   the specimen's own columns, the sentence across two of them; lines that stop at an app's edge
   with a square nub, the control outlined inside; indents halved; underlines only in prose.
2. *Dead space and a lie of omission.* Both apps were mostly empty and nothing invited a touch; the
   desktop's toasts never left because its clock was not running. Redone: a fourth task that says
   what to do ("Tick me and look across"), the app's clock ticked from the page, the picked line
   kept in sight inside its own scroll and never by scrolling the page.
3. *Browsers.* In WebKit the web pane stayed light on a dark page (a frame's colour scheme is not its
   parent's there) and lost its outline (the frame had loaded before the page's script). Fixed by
   telling the frame its theme outright and hooking it again when the app inside says it is ready.

Still wrong in the pictures and to be fixed in the kit, not on the site: the checked box's mark sits
in its corner on the desktop pane, and the desktop's badge has no visible fill in dark (section 14).

## 3. The signature moment, and how it works

```
  desktop app            screens.blood              web page
  (Blood, as wasm,   <-  one line picked  ->   (React, in a frame,
   frames as HTML)       dithered, wired        real links)
        \__________ the same Msg, both ways __________/
                  "core.blood took Msg.Toggle { id: 2 }"
```

- **The desktop pane** is the example's desktop program compiled as it is for
  `wasm32-unknown-unknown`: its core, its screens, the kit, `ui`'s layout, `prim`'s focus and
  layers, `route`. A second entry file (`desk.blood` in the prototype) exports four functions:
  open, call, read, show. `call` takes one input as JSON (pointer move, down, up, text, key, a list
  of core messages, the theme, the size, the clock), steps a headless scene and answers with the
  frame as HTML from `snap.fragment`, the accessibility nodes from `probe.all`, the route's path and
  the core messages the input caused. The page forwards its pointer and keys to it and replaces the
  frame. No canvas, no GPU, no font file of its own: the frame's text is set in the page's Geist.
- **The web pane** is the example's web app, prerendered, in a frame of the same origin: the
  screens `marrow` wrote, on the kit's web components, with real links. Its address is shown above
  it. On the site it is `examples/tasks/web` itself, built under a base address by the kit's own
  Vite plugin (`web/registry/marrow/vite.ts`), so the page on the home page is the example the gate
  tests, not a copy. The prototype was made before that example was merged and carries its own
  stand-in (`/play/tasks`); step 5 replaces it.
- **The mirror.** Each app sends the other what it did as the core's own message. The desktop
  module returns the messages an input caused; the page gives them to the web app's core
  (`mk.send`) or router (`mk.go`). The web app wraps `core.send` and its router's resolve and tells
  the page, which gives the desktop module the same message with no relay back. One line under the
  source says the last message in Blood's own syntax.
- **The lines.** For the picked source line the page looks the control up in both apps by role and
  name: in the web page's document, and in the desktop frame's accessibility nodes (by its words
  where the desktop has no node, as for a disabled button). It draws one-pixel elbow lines, crisp,
  from the line through the gutter to each app's edge, and a one-pixel outline on the control.
  Nothing animates: a line that follows the pointer is seen a hundred times a visit.
- **Keys and readers.** The source is a listbox: one Tab stop, Up and Down among the lines that
  draw something. The desktop pane is one Tab stop that takes typing; a screen reader is told what
  it is and is sent to the web pane, which is a real page, for the same content.
- **Small screens.** Under 800 px the two apps are tabs (Desktop, Web) over the source; between
  800 and 1240 px the apps sit side by side with the source under them and no lines.
- **Cost.** The first paint needs none of it: the poster frame is in the HTML. The desktop module
  (353 KB gzip) is fetched after the page is shown, and should be fetched only once the specimen is
  in view and never on a connection that asked to save data. The web pane is the example's own
  page: it shares the site's script (83 KB gzip for the main file in the prototype) and adds the
  41 KB core.

What has to change so that it is honest and automatic (steps 1 and 5 of section 12):

1. `marrow view --trace` writes, beside `screens.tsx`, a file that says for each kit call its
   source line and the component it became. The site reads the link between a line and a control
   from it, and the hand-made map goes.
2. `snap` takes the text system that measures a frame (the prototype's `GeistText`, built from the
   font's own advance table) so a frame's words fit in the font the page sets them in.
3. The site's build runs `marrow` through the kit's Vite plugin, as the example does: on save in
   development and in every build, so no generated file of the site is ever committed or stale.
4. The desktop module is built by the gate from the example itself, as a third entry beside the
   window and the static site, and the test that the two apps follow each other
   (`prototype/act.mjs`) becomes a browser test of the gate.

## 4. The page map

"Exists" means today's text can be moved with light editing; "write" means new prose; "generated"
means no person writes it. Addresses have no extension; every page has a `.md` twin.

| Address | Page | Source today | State |
|---|---|---|---|
| `/` | What it is, the specimen, three kinds of file, start, what is there and what is not | drafts/home.md | drafted |
| `/start/desktop` | Start on the desktop | desktop/README.md (Install), desktop/kit/README.md | drafted, tried |
| `/start/web` | Start on the web | docs/WEB.md (Installing, Without Tailwind) | drafted, tried in part |
| `/start/both` | One source, two apps: a new project | docs/ARCHITECTURE.md (Starting a project), `examples/tasks/web`, the Vite plugin | write |
| `/one-source` | How one source becomes two apps | docs/ARCHITECTURE.md | drafted |
| `/core` | The core: state, messages, effects, view models | examples/tasks/core, ARCHITECTURE (three kinds of file) | write |
| `/screens` | Screens: what one may say | docs/COMPILER.md (view) | write |
| `/shells` | The two shells | examples/tasks/app/shell.blood, the web example | write |
| `/escapes` | When a screen cannot be shared | ARCHITECTURE (Escapes) | exists |
| `/guides/reactivity` | `rx`: signals and memos | desktop/rx/README.md | exists |
| `/guides/routing` | `route` on the desktop, the routes file and TanStack Router on the web | desktop/route/README.md, COMPILER (view) | exists; the web half to write |
| `/guides/data` | `flow`: resources, jobs, kept files, beats | desktop/flow/README.md | exists, thin: extend |
| `/guides/html-feel` | `prim`: focus, layers, selection, scroll | desktop/prim/README.md | exists, thin: extend |
| `/guides/docking` | Tiles and groups | prim's source and tests | write |
| `/guides/motion` | Steps, not curves; Reduce Motion | kit/motion.blood, WEB.md (Themes, motion, contrast) | write |
| `/guides/theming` | Tokens; with Tailwind and without it; one button changed | WEB.md (Without Tailwind, Rewriting one component's look by hand, Beside other styles, Changing one button) | exists |
| `/guides/your-components` | A component of your own on both sides, and its contract line | kit/README.md, WEB.md (A component), COMPILER (The contract) | write |
| `/guides/testing` | `probe` on the desktop, Playwright on the web | desktop/probe/README.md, WEB.md (Browser tests) | exists |
| `/guides/static-pages` | `snap` | desktop/snap/README.md | exists |
| `/guides/editing` | `edit` | desktop/edit/README.md | exists, thin |
| `/components` | Every component, one line each | registry.json, desktop/kit | generated |
| `/components/<name>` | One page a component: 17 on both sides, and the desktop's own | section 7 | generated |
| `/packages/<name>` | rx, route, flow, edit, prim, probe, snap: every public item | `///` comments | generated |
| `/compiler` | `marrow`: what it is and why it has its own reader | docs/COMPILER.md | exists |
| `/compiler/commands` | tokens, types, bind, view, web, check-contract | COMPILER (Commands) | exists |
| `/compiler/contract` | The contract file | COMPILER (The contract) | exists |
| `/compiler/subset` | What a shared screen can say, and what it cannot | compiler/view.blood and its tests | generated table, prose to write |
| `/compiler/errors` | Every refusal: its words, its cause, its cure | the compiler's tests | generated |
| `/compare` | Beside TanStack Router, UI SDK, shadcn and Solid | desktop/README.md (intro), WEB.md (What does the web's work, React first, When UI SDK changes) | write |
| `/limits` | Known limits and what was not verified | desktop/README.md (Known limits), ARCHITECTURE (Not verified) | exists |
| `/releasing` | Versions, the gate, a release | ARCHITECTURE (Versions and the gate), CONTRIBUTING | exists |
| `/changelog` | Changes | CHANGELOG.md | generated |
| `/llms.txt`, `/llms-full.txt`, `/search.json`, `/sitemap.xml` | For agents and tools | section 9 | generated |

Order in the side list: Start, One source (one-source, core, screens, shells, escapes), Guides,
Components, Packages, Compiler, About (compare, limits, releasing, changelog).

## 5. The anatomy of each kind of page

**Every page.** A 48 px bar that stays: the mark and name, three links (Docs, Components, Compiler),
search (a field that says its key), the theme (system, light, dark), the version. A foot: the
version and what it was tested on, llms.txt, this page as Markdown, the changelog. A skip link.
The side list is server-rendered links, the current one dithered. No breadcrumb trail beyond one
mono line naming the section.

**Home.** (1) The sentence in the pixel face, on the specimen's first two columns; the paragraph on
the third; under them the two starts and one mono line of truth (version, platforms, what is not
there). (2) The specimen, whole inside the first screen at 1440 by 900. (3) Calm, read downward:
three kinds of file as a table; both starts side by side with their real commands; what is there
and what is not, as two plain lists of equal weight; every component as a two-column index with its
one line. No testimonials, no logos, no numbers in big type.

**Guide.** Three columns at 1240 and up: the side list (208), the text (to 68 characters a line,
15/24), "on this page" (176). The head is a mono section line, an h1 (28/32, medium), a lead
(17/26, muted). Then prose with samples. A sample is a figure: a mono caption with the file it came
from and its lines, the code in three inks, a copy button that appears on hover and for the
keyboard. A note is a hairline box with one bold word; there is one kind, not four colours. Each
guide ends with "Next" naming one page, and "Limits" where the package has them.

**Component.** Drawn from the source, in this order: title and its one line (registry.json); a mono
row of facts (the web file and its length, the primitive it stands on, the desktop functions,
whether a shared screen may use it); **the pair**: the desktop's frame beside the live web example,
one box split by a hairline, each side saying what it is; tabs React and Blood with the example's
source; Install; Parameters (the contract's line as a table: the Blood parameter, its type, the web
prop, how it is written); Keyboard (a table a test executes); What a screen reader hears (the
desktop's own tree beside the web's committed snapshot, and a note when they differ); In a shared
screen (the Blood line and what `marrow` writes from it); Its look (the `look` object, the data
attributes, the whole file folded). A component only on the desktop has the same page without the
web half and says so in its facts.

**Package.** Its README as the guide links to it, then every public item in source order: the
signature in mono, its `///` comment as prose, the file and line. Tests that are examples are
samples.

**Compiler error.** One entry an error: its exact words as the compiler prints them, the smallest
source that causes it, what to write instead, each taken from the test that asserts it. The page is
one long list with an anchor an error, so an error pasted into search lands on it.

**Not found.** One sentence and the search field with the address's last word in it.

## 6. Type, colour, space and motion

The site is built on `web/registry/styles/tokens.css`. The kit's scale is an application's: its
largest text is 20 px and its largest space 24. A page that is read needs a few more steps, named
`--doc-*` in the prototype's `site.css`. They should become tokens of the kit (a "reading" group
in the desktop theme too, since `snap` pages need them), not stay private to the site.

| Use | Token the kit has | Token it needs (prototype's name, value) |
|---|---|---|
| Faces | `--font-mk` Geist, Geist Mono, `--mk-pixel-title` 26.316 px for Geist Pixel | none |
| Chrome text | `--mk-text-xs` 11, `-sm` 12, `-md` 13, `-lg` 14 | none |
| Body of a page | | `--doc-read` 15/24 |
| Lead | | 17/26 |
| Headings | `--mk-text-h3` 15, `-h2` 17, `-h1` 20 | `--doc-h2` 20/28, `--doc-h1` 28/32 |
| The sentence | `--mk-pixel-title` (one pixel a point) | `--doc-display` 52.632/56: two points a pixel, so the face stays on the grid; 26.316/32 under 720 px |
| Code | `--mk-text-code` 12.5/20 | none |
| Measure | | `--doc-measure` 68ch |
| Space | `--mk-space-*` 2 to 24 | `--doc-gap-*` 32, 48, 72, 112 (between sections) |
| Edge | | `--doc-edge` 32, 16 under 720 px |
| Bar | `--mk-h-*` to 40 | `--doc-bar` 48 |

Colour is the kit's and nothing is added. Paper `body`; a pane's bar `surface`; code and fields
`input`; three inks `fg`, `muted`, `faint`; rules `hairline`, `hairline-hover`; dither in
`grain`; the focus ring `focus`; `button` blue on the primary button and on the one-pixel mark
beside the last message, nowhere else; `done` and `destructive` only inside examples. Dark is the
kit's dark, by `data-theme` and the system's setting, with no flash: the theme must be set
before paint, as the gallery's preference script does.

Code has no palette. Comments are `faint`, strings and keywords `muted`, a call's name medium
weight, the rest `fg`. It reads as the page's own text and works in both themes and in forced
colours with no second theme.

Motion is the kit's: `--mk-step` 40 ms and stepped eases. The site uses it in three places and
nowhere else: a toast (the kit's), the search dialog (the kit's dialog), and a copied mark held for
the kit's hold. Hover, the picked line, the lines of the specimen, tabs and anything a key does
change at once. Reduce Motion keeps what the kit keeps. Nothing scrolls into view by itself, nothing
enters on scroll.

Layout. One grid for the home page: 380, the rest, 380, with 56 px gutters that carry the lines.
Guides: 208, text, 176 with 48 px between. Breakpoints 1240, 800, 720. Borders are hairlines and
square; the notch belongs to the kit's controls and is not put on panes.

## 7. What is generated, from what

One build step, `site/gen` (TypeScript run by Node, no dependency), writes `site/src/gen/*.json`
and fails loudly. The prototype's `gen.mjs` is its seed.

| On the page | Read from | How |
|---|---|---|
| A component's title, line, dependencies | `registry.json` | as it is |
| Its web source, `look` object, variants, sizes, data attributes | `web/registry/ui/<name>.tsx` | the file's text; the `look` object's keys by a small reader (TypeScript 7 has no API to ask) |
| Its desktop functions, their types and comments | `desktop/kit/*.blood` | `blood map` and the `///` comments above each `pub fn` |
| Parameters table | `web/contract.marrow` | each function line split into parameter, web prop and kind; the kinds' words from one table |
| The live example and its source | one file a component, `web/gallery/src/examples/<name>.tsx`, which the gallery itself renders | imported as a module and as text (`?raw`), so the example shown is the example run |
| The desktop frame | a Blood test a component in `desktop/kit`, the gallery's twin | `snap.fragment` at build, dark and light |
| What a screen reader hears | web: `web/tests/gallery.spec.ts-snapshots/*.aria.yml`; desktop: `probe.all` of the same frame | committed by the browser test; a page fails to build with no snapshot |
| Keyboard | `site/keys/<name>.ts`: rows of key, what it does, and a function that proves it | the table is printed from the rows; the gate's browser test runs each row's function |
| In a shared screen | `examples/tasks/app/screens.blood` and `marrow view --trace` | the first call of that component and what it became |
| Package pages | `desktop/<pkg>/*.blood` | every `pub` item with its comment, in source order |
| Compiler errors | `compiler/*_tests.blood` | each test that expects a refusal gives its source, the message and the cure |
| The subset table | `compiler/view.blood`'s list of what it takes, and `web/contract.marrow` | generated; the prose around it is written |
| The specimen | `examples/tasks` | the desktop module, the web app (the example's own build, through `web/registry/marrow/vite.ts`), the trace |
| A guide's live example that is a shared screen | a `screens.blood` beside the page | the same Vite plugin: `marrow` on save and in the build, the desktop frame by `snap` |
| Every figure on a page (lines written, sizes, counts, times) | the build | `site/gen` measures it and writes `figures.json`; a page names a figure, it does not type one |
| Version, what it was tested on | `desktop/all/marrowkit.blood`, `workspace.blood`, `pnpm-workspace.yaml` | as they are |
| Changelog | `CHANGELOG.md` | as it is |

**Samples.** No code is typed into a page. A page's Markdown names a region of a file:

    ```blood file=examples/tasks/app/screens.blood region=list_screen
    ```

and the build fills the fence. A region is a `pub fn`, `pub struct` or `pub enum` by name, a line
range checked against a first-line pattern (`lines=12-14 starts="text_field("`), or a span between
`// sample: name` and `// end`. The file must be one the gate compiles or runs: a Blood package's
file, a file under `web/` that `tsc` checks, or a script under `site/samples/` that the gate's
`installs` part executes (the two starts are such scripts, so the commands on the page are the
commands that ran). A fence with code typed in it fails the gate, with three exceptions that are
listed in one place: a compiler error's printed words, a file tree, and a placeholder a reader must
fill.

## 8. Writing the prose

Pages are Markdown files in `site/pages`, one a page, with a small head (title, the one line, the
section, the order). A package's README stays where it is and stays the package's page: the site
includes it, it is not copied. `docs/ARCHITECTURE.md`, `docs/WEB.md` and `docs/COMPILER.md` are
design records; their living parts move into pages (the map says which) and the records keep the
decisions and the measurements, with a line at the top saying where the manual is.

The voice, as in the drafts: what it is, then how, in plain sentences; "you" for the reader; no
"simply", "just", "powerful", "seamless", "blazing"; a limit is said where the reader would meet it,
not on a page of its own only; every number is a figure the build measured and printed, never one
typed from memory or from an older document.

## 9. Search, Markdown and agents

**Search** has no server and no new dependency. The build writes `search.json`: one record a
heading (page, heading, the first 200 characters under it, the section) and one a public name
(component, function, token, compiler error's words). It is fetched on the first press of the field
or of its key. The list is UI SDK's command list inside the kit's dialog, matched with its own
text matcher: names before headings before text, a prefix before a word inside. Enter goes; the
arrows move; no animation, as for anything a key opens. With JavaScript off the field is a link to
`/components`, which lists everything. At today's size the index is under 100 KB; if ranking
proves poor at ten times that, MiniSearch is the one dependency worth asking for.

**Markdown.** Every page is also `<address>.md`: the page's own Markdown with its samples filled
in and its generated tables written as Markdown tables. The foot of each page links to it.

**llms.txt** lists every page with its one line, grouped as the side list is, linking the `.md`
twins; **llms-full.txt** is all of them in one file. Both are written by the same step that writes
the pages, so they cannot lag.

## 10. The gate's new part: `site`

`sh check.sh site`, and in `sh check.sh` after `example`:

1. **Every thing has a page.** Each item of `registry.json`, each `desktop/kit` family, each
   package under `desktop/`, each `marrow` command and each compiler refusal has a page, and no
   page names a thing that is gone.
2. **Samples.** Every fence names a file and a region that exist; the file is one the gate
   compiles; no fence holds typed code outside the listed exceptions.
3. **Links.** Every internal link and anchor resolves in the built files; external links are
   listed, not fetched (the gate has no network).
4. **Twins.** Every page has its `.md`; `llms.txt` names every page; `search.json` has every
   heading.
5. **It builds** to static files with no server, and each page's HTML holds its text (JavaScript
   off).
6. **Browser** (Chromium, WebKit, Firefox): the two apps follow each other; each component's
   keyboard rows hold; no page scrolls sideways at 375 px; both themes have no contrast failure in
   body text; Tab reaches everything and the ring shows.
7. **Budgets.** The home page's own JavaScript and CSS stay under what they are in the prototype
   plus a tenth; the desktop module is not requested before the page is shown.
8. **Private.** The existing part already covers the new files.

## 11. Dependencies proposed

None was installed. All are for the build; none reaches the reader.

| Dependency | Why it earns its place | Version and size | Without it |
|---|---|---|---|
| `shiki` (dev) | Tokens for TSX, CSS, shell and JSON at build time, as spans the site colours with its three inks. TSX is the one language a few regular expressions get wrong. Blood through a small TextMate grammar kept in this repository | the current major; the version and its size are to be read at install, I could not look them up here. Nothing of it is shipped | the prototype's 40-line tokenizer: good for Blood and shell, wrong on some TSX |
| `marked` (dev) | Markdown to HTML at build for the prose pages. One package with no dependencies; the fences, heads and `.md` twins are ours, about 150 lines | the current major; a few hundred KB installed, nothing shipped | writing guides as TSX, which loses the `.md` twin as the source |
| `minisearch` | Only if the hand-made matcher ranks badly once the site is ten times larger | about 7 KB gzip in the page | UI SDK's matcher over the static index (the default) |

Not proposed: a docs framework, MDX, a search service, an icon set, analytics, a font.

One tool, not a package: the gate needs `wasm-ld` to build the core and the desktop module. It is
LLVM's linker; `marrow web` already needs it and the start page must say so.

## 12. The work, in steps

Each step ends with the whole gate green. Steps 1 to 3 can run beside each other; 5 needs 1.

1. **The kit's faults that the site stands on** (section 14, faults 1 to 6).
   *Done when* `snap` takes a text system and has Geist's; a frame's marks sit where the window draws them; the
   root README says what is true; `marrow view --trace` exists with its test.
2. **The skeleton.** `site/` as a workspace member: TanStack Start, prerendered; the bar, side
   list, foot, themes, not-found; the reading tokens added to the kit; the `site` part in
   `check.sh` with checks 3 and 5.
   *Done when* the home page's text and two guide pages build to static files, both themes, 375 to
   1440, JavaScript off, in three browsers.
3. **Pages from Markdown.** The loader, sample fences, regions, the `.md` twins, `llms.txt`,
   `llms-full.txt`; the two start scripts under `site/samples` run by `installs`.
   *Done when* checks 2 and 4 pass and a deliberately stale region fails the gate.
4. **The reference.** `site/gen`; the gallery split into one example file a component; the desktop
   frames; the component page for all seventeen and for the desktop's own; package pages; the
   keyboard rows and their test.
   *Done when* check 1 passes, removing a component's page fails the gate, and no component page
   holds a hand-written table.
5. **The specimen.** The desktop module built by the gate from the example; `examples/tasks/web`
   itself in its frame, built by the kit's Vite plugin; the mirror; the trace; lines and outlines; tabs under 800 px; the poster.
   *Done when* the gate's browser test shows both apps following each other in three browsers, the
   hand-made map is gone, and the home page's first screen matches `pictures/home-dark-1440-chromium.png`
   with the checked box's mark in its middle.
6. **Search.**
   *Done when* a component's name, a function's name and a compiler error's words each land on
   their page by keyboard alone, and the index is not fetched before the first use.
7. **The guides.** Move the pages marked "exists", write the ones marked "write", in the map's
   order. *Done when* every row of the map has its page and each was read once by someone who did
   not write it.
8. **The compiler section.** Errors and the subset generated from the tests.
   *Done when* every refusal the tests assert has an entry and a new test without one fails the gate.
9. **Audit.** Keyboard, readers' trees, contrast, forced colours, right to left, 320 px, budgets.
   *Done when* checks 6 and 7 pass.
10. **Publishing** waits for the owner: the address, the host, the first tag.

## 13. Decisions for the owner

The default is taken unless told otherwise.

| # | Question | Default |
|---|---|---|
| 1 | The two build dependencies, `shiki` and `marked` | Yes to both, pinned in the catalog |
| 2 | The sentence | "One screen in Blood becomes a desktop app and a web page." |
| 3 | The desktop app live on the home page (353 KB gzip, fetched after the page is shown) or only its still frame | Live, fetched when the specimen is in view, never on save-data |
| 4 | Where the site lives | `site/` at the root, a workspace member; this folder keeps the plan |
| 5 | One text or two for a package | One: the README is the page |
| 6 | Show where the desktop and the web differ (a button's padding, a disabled button in the reader's tree) | Show them on the component's page, and open each as a fault to close |
| 7 | Pages for the desktop kit's own pieces that the web lacks (list, panel, sheet, tile, viewer and others) | Yes, generated, marked "desktop only" |
| 8 | Versions of the docs | One, the newest, until 1.0; the changelog page says what changed |
| 9 | Host and address | Static files on GitHub Pages at the repository's address until a domain is chosen; nothing is published by this work |
| 10 | Analytics | None |
| 11 | The home page's example | The tasks example, as it is in the repository; a second, richer one later |

## 14. Faults found in the kit

1. Closed by the merge of the web example into this branch: `web/registry/marrow/react.ts`,
   `start.tsx` and `vite.ts` now exist. The prototype's own `react.ts` was written before and goes.
2. The root README still says the web is "being designed".
3. `marrow web` needs `wasm-ld` and no document says so; on a stock Mac it fails at the link.
4. `snap` cannot be given the text system a frame is measured with, and a kit button measures its
   label through the headless window's own text, not the one the scene is stepped with: in a frame
   set in Geist the label's room is wider than its words. The prototype centres such labels in CSS.
5. In a `snap` frame a checkbox's check mark is drawn in the box's corner, not its middle.
6. `marrow view` leaves no trace of which source line became which component.
7. Desktop and web differ where they need not: a default button pads its label by 10 on the desktop
   and 6 on the web; a disabled button is absent from the desktop's accessibility tree and present,
   disabled, on the web; a checkbox on the desktop has the role of a button with a checked flag; a
   row's label is cut at about 28 characters on the desktop and wraps on the web; the plain badge's
   fill is invisible in the desktop's dark theme.
8. The kit's tokens stop at an application's sizes (section 6), and the web half has no command
   list, popover, tooltip, table, code block or tree of its own: the site uses UI SDK's directly for
   search and plain CSS for tables and code, and each is a candidate for the kit.
9. TypeScript 7 has no JavaScript API, so nothing can ask it for a component's props; the site reads
   the contract and the source text instead.
10. The gallery is one route with every example in it; a page a component needs one file an example.
11. ARCHITECTURE.md says `desktop/install.sh` copies the kit. That file is Blood's toolchain
    installer; the kit is copied by hand (two copies and a `sed`).
12. The README's example and the kit's first program exist only inside READMEs; a page and a README
    cannot both include them until each is a file.

## 15. Not verified

- The registry's GitHub address (`letstri/marrowkit/<item>`): nothing is pushed, so the web start's
  commands were not run from the network. WEB.md records them run against a local build.
- The desktop start was run against a local clone (`blood pkg lock` 10.5 s, `blood run` 3.6 s, exit
  0), not against the address in the README.
- The prototype was not rebuilt on the web example, which was merged into this branch after the
  pictures were taken; its web pane is a stand-in made from `marrow`'s output for the same screens.
  The example itself was built here once, to check its figures: for `/`, gzipped, 2.2 KB of HTML,
  10.0 KB of CSS, 164 KB of JavaScript and 40.8 KB of wasm.
- A screen reader was not listened to: the accessibility trees were read, by `probe` and by
  Playwright.
- The desktop pane was not compared pixel by pixel with the real window.
- Real phones: 375 px was a desktop browser's window. Safari was Playwright's WebKit.
- The versions and sizes of the proposed dependencies.
- Intel Macs, Windows, Linux and mobile remain as the READMEs say: not supported or not run.

## 16. The prototype's addresses

The prototype put guides under `/docs/...`; the map above drops that prefix. Its pictures:

| Picture | What it shows |
|---|---|
| `home-dark-1440-chromium.png`, `home-light-1440-firefox.png` | The first screen |
| `home-line-12-dark-webkit.png` | The text field's line picked: both fields outlined and wired |
| `home-full-light-chromium.png` | The whole home page |
| `home-light-375-webkit.png` | The home page on a phone's width |
| `home-no-javascript-light.png` | The first screen with JavaScript off |
| `button-dark-1440-firefox.png`, `button-full-light-chromium.png`, `button-dark-375-webkit.png` | The component page |
