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
- Marks are drawn (the class `mark-*` wrote no CSS), an outline button shows the page through it, and
  the box's inks are `--mk-fill` and `--mk-edge`, which a box no longer hands to what is inside it.

### Compiler

- `marrow tokens`: a kit's sizes, times, springs, steps, bitmap marks and themes as CSS custom properties.
- `marrow types`: TypeScript for every type of a core that derives `std.Json`.
- `marrow bind`: a core as a typed class for TypeScript, over wasm.
- `marrow view` and `marrow web`: screens as React components, by a contract that says what each function
  of the kit is on the web and an app's file with its addresses and its own components.
- `marrow check-contract`: which line of the contract a change of the kit or of a component left behind.
- What it cannot carry over is refused with its file, its line and what to write instead, all in one run.
