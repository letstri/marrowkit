---
title: MarrowKit
line: One screen in Blood becomes a desktop app and a web page.
---

> Draft. A fence that names a file is filled by the build from that file (PLAN.md, section 7); the
> line in italics under it says what it will show. Nothing here is typed code.

# One screen in Blood becomes a desktop app and a web page.

MarrowKit is a kit for building interfaces from one source. You write the logic and the screens
once. The desktop compiles them as they are; for the web, `marrow`, the kit's compiler, writes the
React you would have written. Both run below.

[Start on the desktop](/start/desktop) · [Start on the web](/start/web)

0.1.0 · macOS on Apple silicon · the web · mobile not yet

<!-- the specimen: PLAN.md, section 3 -->

Under the desktop app:
The desktop program, compiled for this page as it is: the same core, screens, kit and layout. On a
Mac the GPU paints each frame; here it is written as HTML.

Under the source, before anything is pressed:
Press, type or tick in either app: each sends the core one message, shown here.

Under the source, afterwards:
core.blood took `Msg.Toggle { id: 2 }`

Under the web page:
The page `marrow` wrote from the same file: React on real elements. Each filter is a link with an
address of its own.

The fourth task in both apps: Tick me and look across

## Three kinds of file

An app is a core, its screens and a thin shell for each platform. The rule that keeps it honest: a
screen computes nothing. It shows the fields of its view model and puts messages on controls, so
the same file reads the same on every platform.

| File | Holds | Desktop | Web |
|---|---|---|---|
| `core.blood` | State, messages, effects, view models. No window, no page. | compiled | compiled to WebAssembly, with its types as TypeScript |
| `screens.blood` | Functions from a view model to kit components. | compiled | translated to TSX |
| shell | Window or router, storage, network. | {{figure desktop.hand.lines}} lines of Blood | {{figure web.hand.lines}} lines by hand |

[How one source becomes two apps](/one-source)

## Start

### On the desktop

A Blood package fetched from Git, and the kit copied into your app.

```blood file=site/samples/start-desktop/package.blood region=marrowkit
```
*the one dependency line*

```sh file=site/samples/start-desktop.sh region=run
```
*`blood pkg lock`, `blood run`*

[Every step](/start/desktop)

### On the web

Components arrive as files through the shadcn CLI. No Blood is needed for the web kit alone.

```sh file=site/samples/start-web.sh region=tailwind
```
*the three shadcn commands*

[Every step, and the way without Tailwind](/start/web)

## What is there, and what is not

### Works, with tests

- Desktop: seven packages and a component kit, on macOS on Apple silicon.
- Web: seventeen components on UI SDK, with Tailwind 4 or on one plain stylesheet.
- The compiler: tokens, types, a typed binding to the core, and screens as TSX.
- Dark and light, Reduce Motion, forced colours, right to left, 320 px wide.

### Not yet

- Mobile. Blood has iOS and Android hosts; nothing here was run on them.
- Intel Macs, Windows and Linux on the desktop.
- In a shared screen: a choice of several, `match`, plain text, a box's own width.
- A release. Version 0.1.0 has no tag and no package in a registry.

## Components

<!-- generated: every item of registry.json, its title and its one line, two columns -->

---

MarrowKit 0.1.0. MIT. Pinned to Blood 0.0.24; tested on macOS on Apple silicon and in Chromium,
WebKit and Firefox. · llms.txt · This page as Markdown · Changelog

<!--
Notes for the implementer, not for the page.
- "seven packages", "seventeen components", the version and every {{figure ..}} are printed by the
  build, not typed. The prototype's table still says "about 95 lines" for each shell, from an older
  document: wrong to keep.
- The "Not yet" list for shared screens must be generated from the subset table (/compiler/subset);
  the four named here are the ones docs/COMPILER.md names today: check them against the compiler's
  tests before the page is published.
- The page title for a browser tab and a shared link: "MarrowKit: one screen, a desktop app and a
  web page". The picture for a shared link is the first screen, dark, made by the build.
-->
