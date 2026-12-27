---
title: One screen in Blood becomes a desktop app and a web page.
line: MarrowKit is a kit for building interfaces from one source. You write the logic and the screens once. The desktop compiles them as they are; for the web, marrow, the kit's compiler, writes the React you would have written.
section: Home
order: 0
---

[Blood](https://github.com/anomalyco/blood) is a programming language that compiles to native programs. The kit is for
whoever wants a Mac app and a web page from one source and will write Blood for it. A React developer can take
the web half alone, with no Blood.

## Three kinds of file

An app is a core, its screens and a thin shell for each platform. The rule that keeps it small: a
screen computes nothing. It shows the fields of its view model and puts messages on controls, so
the same file reads the same on every platform.

| File | Holds | Desktop | Web |
|---|---|---|---|
| `core.blood` | State, messages, effects, view models. No window, no page. | compiled | compiled to WebAssembly, with its types as TypeScript |
| `screens.blood` | Functions from a view model to kit components. | compiled | translated to TSX |
| shell | Window or router, storage, network. | {{figure desktop.hand.lines}} lines of Blood in the example | {{figure web.hand.lines}} lines by hand in the example |

[How one source becomes two apps](/one-source)

## Start

{{columns}}
### On the desktop

A Blood package fetched from Git, and the kit copied into your app.

```blood file=desktop/README.md line="Dep { name:"
```

[Every step](/start/desktop)

### On the web

Components arrive as files through the shadcn CLI.
```sh file=site/samples/start-web.sh region=tailwind
```

[Every step, and the way without Tailwind](/start/web)
{{end}}

## What is there, and what is not

{{columns}}
### Works, with tests

- Desktop: {{figure packages}} packages and a component kit, on macOS on Apple silicon.
- Web: {{figure components}} components on UI SDK, with Tailwind 4 or on one plain stylesheet, tested in Chromium, WebKit and Firefox.
- The compiler: tokens, types, a typed binding to the core, and screens as TSX.
- Dark and light, Reduce Motion, forced colours, right to left, 320 px wide.

### Not yet

- A release. Version {{figure version}} has no tag and no package in a registry.
- Mobile. Blood has iOS and Android hosts; nothing here was run on them.
- Intel Macs, Windows and Linux on the desktop.
- Some things a shared screen cannot say: [the list](/compiler/subset).
{{end}}

## Components

{{components}}
