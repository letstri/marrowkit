# Changelog

One version for the whole repository. Each part writes under its own heading only.

## 0.1.0 (unreleased)

### Desktop

What changed is in [desktop/CHANGELOG.md](desktop/CHANGELOG.md).

### Web

- The workspace, its pinned versions, the tokens of the desktop kit as CSS, the look for Tailwind and
  the plain stylesheet compiled from it, both as registry items.
- Fourteen components on UI SDK (button, checkbox, switch, radio group, text field, field, progress,
  badge, empty state, alert, dialog, toaster, tabs, menu), `Row`, `Col`, `Spacer` and `Title`, each a
  registry item; a gallery of all of them, tested in Chromium, WebKit and Firefox.
- An example with no Tailwind, with one button's look written by hand.
- Marks are drawn (the class `mark-*` wrote no CSS), an outline button shows the page through it, and
  the box's inks are `--mk-fill` and `--mk-edge`, which a box no longer hands to what is inside it.

### Compiler

- The package, with no command yet.
