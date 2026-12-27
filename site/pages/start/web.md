---
title: Start on the web
line: The kit's components in a React app, with Tailwind or without it.
section: Start
order: 2
---

The web half of the kit is React components on [UI SDK](https://ui-sdk.dev), delivered as files
through the shadcn CLI. You need no Blood for it. A component is one file you own: its structure, and
its whole look in one object at the top.

You need a React 19 app in which `@/` means `src/`: `"paths": { "@/*": ["./src/*"] }` in `tsconfig.json`,
and the same said to your bundler. In Vite 8 that is `resolve: { tsconfigPaths: true }`. The kit is tested with
Vite 8 and TanStack Start; nothing in it asks for either.

The components are files of this site, under `/r`, and follow the repository's branch `main`.

> {{figure version}} is not tagged yet and nothing is in npm. The commands were run against the registry served
> on one machine, not from this address.

## With Tailwind 4

Tailwind is set up in your app already: its plugin in the bundler, and `@import "tailwindcss"` in your CSS.

```sh file=site/samples/start-web.sh region=tailwind
```

`init` writes `components.json`, `lib/utils.ts` and shadcn's theme. The first `add` writes the
tokens and `styles/marrowkit.css`, installs `@ui-sdk/react` and `geist`, and puts the stylesheet's
import into your app's CSS by itself. Each later `add` writes one component. Without `--preset`,
`init` stops at a question.

Then use one:

```tsx file=web/gallery/src/examples/field.tsx
```

## Without Tailwind

The same components run on one plain stylesheet. `shadcn init` refuses a project with no Tailwind, but
`shadcn add` needs only a `components.json`, so you write that file by hand:

```json file=docs/WEB.md fence="{"
```

```sh file=site/samples/start-web.sh region=plain
```

It writes `styles/marrowkit.plain.css`, a `cn` that only joins class names, and the components, and
leaves your CSS alone. It installs `@ui-sdk/core`, `@ui-sdk/react`
and `geist`. Import UI SDK's layer file, the font and the kit's stylesheet once. In your app the last is `./styles/marrowkit.plain.css`; the example here has it from its place in the repository:

```tsx file=examples/plain/src/main.tsx line='import "@ui-sdk' to='import "../../../web/registry/styles'
```

## Without the shadcn CLI

The files are in `web/registry` of the repository: `ui/` for the components, `styles/` for the tokens
and the stylesheets. Copy what you use; a component imports only `cn`, UI SDK and the components it is
drawn with.

## Themes

The theme is one attribute on `<html>`: `data-theme="dark"`, `"light"`, or none to follow the system.
The kit follows Reduce Motion and forced colours by itself. [Theming](/guides/theming) has the tokens
and how to change one component's look.

## What you have

Real elements: links are links, text can be selected, a page can be rendered on a server. A component
that acts is a UI SDK part with the kit's look, so its keyboard and its accessibility are that part's.
[Components](/components) lists all of them, each with what a screen reader is given.

- **React first.** UI SDK has other frameworks; the kit's components are written for React.
- **UI SDK is a beta.** The kit pins one version; [Beside other tools](/compare) says what follows.
