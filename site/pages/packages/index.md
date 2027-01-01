---
title: Take one library
line: Each library stands alone. One command brings it into your app, and you take only what you need.
section: Libraries
order: 20
---

Each library's page begins with the smallest program that uses it, to copy and run, and grows from there. New to the language? [Reading Blood](/start/blood) has its signs on one page.

{{map}}

## How to add one

In your app's folder, run the line that the library's page has. This one adds `router`:

{{adding router}}

Then call the library by its name, with nothing to import: `router.History.new(…)`.

- The line is Blood's own command, and long because Blood has no package registry yet: copy it.
- `--rev` names the exact version of MarrowKit, the one the components come from, so your app has one copy of each library.
- `package.blood` then names the library, with what it may reach: `Fs` is files, `Process` is starting programs. Blood refuses the rest.
- A library that a component brought is in the app already, and needs nothing.

## In an app you have

Any Blood app will do; it needs nothing of MarrowKit first.

- **A library**: Blood's own command, as above.
- **Components**: `marrow add button menu`, in an app with a window. Their files go into `kit/`, and the libraries they stand on come along. An app that opens its own window is told the few lines its loop needs: [Prim](/packages/prim#connecting-it).
- **Building and releasing**: `marrow new .` writes `marrow.json`, `./marrow` and, where there is none, `AGENTS.md`, and asks for the app's name and bundle id. Then [Make it an application](/start/app).

## Known limits

macOS on Apple silicon and Linux are whole. On Windows apps run, install and update there in our tests, and no person has used one yet.

{{include docs/PACKAGES.md#Known limits}}
