---
title: Start on the web
line: The kit's components in a React app, with Tailwind or without it.
section: Start
---

> Draft. A fence that names a file is filled by the build from that file (PLAN.md, section 7); the
> line in italics under it says what it will show. Nothing here is typed code.

# Start on the web

The web half of the kit is React components on [UI SDK](https://ui-sdk.dev), delivered as files
through the shadcn CLI. You need no Blood for it. A component is one file you own: its structure,
and its whole look in one object at the top.

You need a React 19 app. The kit is tested with Vite 8 and TanStack Start; nothing in it asks for
either.

## With Tailwind 4

```sh file=site/samples/start-web.sh region=tailwind
```
*`shadcn init` with the UI SDK base, then `add` the style and the components you want, by name*

`init` writes `components.json`, `lib/utils.ts` and shadcn's theme. The first `add` writes
`styles/tokens.css` and `styles/marrowkit.css`, installs `@ui-sdk/react` and `geist`, and puts
the stylesheet's import into your app's CSS by itself. Each later `add` writes one component.
Without `--preset`, `init` stops at a question.

Then use one:

```tsx file=site/samples/start-web/src/App.tsx
```
*a page with a Button, a few lines*

## Without Tailwind

The same components run on one plain stylesheet. `shadcn init` refuses a project with no Tailwind,
but `shadcn add` needs only a `components.json`, so you write that file by hand:

```json file=site/samples/start-web-plain/components.json
```
*twelve lines*

```sh file=site/samples/start-web.sh region=plain
```
*`add` the plain style and the components*

It writes `styles/marrowkit.plain.css`, a `cn` that only joins class names, and the components,
and leaves your CSS alone. Import two files once:

```css file=site/samples/start-web-plain/src/index.css
```
*UI SDK's layer file and the kit's plain stylesheet*

## Without the shadcn CLI

The files are in `web/registry` of the repository: `ui/` for the components, `styles/` for the
tokens and the stylesheets. Copy what you use; each component imports only `cn` and UI SDK.

## Themes

The theme is one attribute on `<html>`: `data-theme="dark"`, `"light"`, or none to follow the
system. The kit follows Reduce Motion, more contrast and forced colours by itself.
[Theming](/guides/theming) has the tokens and how to change one component's look.

## What you have

Real elements: links are links, text can be selected, a page can be rendered on a server. Each
component is a UI SDK primitive with the kit's look, so its keyboard and its accessibility are
that primitive's. [Components](/components) lists all of them with what a screen reader hears.

## Limits you will meet first

- **Nothing is released.** The registry's address is this repository on GitHub, and the repository
  is not public yet. Until it is, build the registry from a clone and name its files by their
  address or their path.
- **React first.** UI SDK has other frameworks; the kit's components are written for React.
- **UI SDK is a beta.** The kit pins one version; [When UI SDK changes](/compare) says what follows.

Next: [one source, two apps](/start/both), if the same screens should also be a desktop app.

<!--
Notes for the implementer, not for the page.
- After this draft the web example was merged into the branch; /start/both can now be written from
  examples/tasks/web and its Vite plugin.
- Tried on this branch: the components were used straight from web/registry in a TanStack Start
  app (the prototype), with Tailwind, in three browsers. Not tried here: the shadcn commands, which
  need the network. docs/WEB.md records both ways run with shadcn 4.24.1 against a local build of
  the registry; the GitHub address form has never been run.
- site/samples/start-web.sh and the two sample apps are what the gate's installs part already does
  in web/installs.mjs and web/plain.mjs: make those the samples, so the page shows what ran.
- "Build the registry from a clone" needs its exact command from web/installs.mjs before
  publishing; it is left as prose here because I did not run it.
-->
