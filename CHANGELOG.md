# Changelog

One version for the whole repository. Each part writes under its own heading only.

## 0.1.0 (unreleased)

### Desktop

What changed is in [desktop/CHANGELOG.md](desktop/CHANGELOG.md).

### Web

- The workspace, its pinned versions, the tokens of the desktop kit as CSS, the look for Tailwind and
  the plain stylesheet compiled from it, both as registry items.
- Fourteen components on UI SDK (button, checkbox, switch, radio group, text field, field, progress,
  badge, empty state, alert, dialog, toaster, tabs, menu), `Row`, `Col`, `Spacer`,
  `Page`, `List`, `Item` and `Title`, each file a registry item; a new page takes the keyboard; a gallery of all of them, tested in Chromium, WebKit and Firefox.
- An example with no Tailwind, with one button's look written by hand.
- The tasks example as a site, from the desktop app's core and screens: three prerendered lists, a page a task, kept in the browser.
- `marrow/`, a registry item: the hooks of a core, the start that says when it did not come, and a Vite plugin that runs
  `marrow` before a build and at each save.
- A long word in a `Title` breaks instead of widening the page; Firefox no longer brings back a button's `disabled` after a reload.
- Marks are drawn (the class `mark-*` wrote no CSS), an outline button shows the page through it, and
  the box's inks are `--mk-fill` and `--mk-edge`, which a box no longer hands to what is inside it.

- Reading sizes among the tokens: the measure, and the sizes of a page to read (`--mk-text-read` and its kin).
- The contract covers `title`, `list`, `item`, a field's name and a chosen button, so a shared screen
  uses them. `--mk-rise` now comes from the desktop's tokens.
- Each component has one small example of its own, which the gallery and the documentation both run.

### Documentation

- `site/`: a page for every component, package, command and refusal of `marrow`, written at each build from
  the source and its tests, beside the guides. The home page runs the example's desktop app and its web
  app side by side. Every page is also Markdown, listed in `llms.txt`, and the registry is served at `/r`.
  It is at https://marrowkit.com, as static files.

### Compiler

- `marrow tokens`: a kit's sizes, times, springs, steps, bitmap marks and themes as CSS custom properties.
- `marrow types`: TypeScript for every type of a core that derives `std.Json`.
- `marrow bind`: a core as a typed class for TypeScript, over wasm.
- `marrow view` and `marrow web`: screens as React components, by a contract that says what each function
  of the kit is on the web and an app's file with its addresses and its own components.
- `marrow check-contract`: which line of the contract a change of the kit or of a component left behind.
- `core.ts` loads the core by `loadCore()`, which can be called again when it failed; Back goes home from a tab's first page;
  a stray query does not unmark the link one is at.
- `marrow web` finds `wasm-ld` by itself, runs under `blood run` and from any folder, and writes no page file before its core is built.
- `marrow view --trace` writes what became of each kit call: its line, its component, the words it is known by and its TSX.
- `marrow tokens` passes over a theme's control id, which is no colour.
- What it cannot carry over is refused with its file, its line and what to write instead, all in one run.
