---
title: Start from one source
line: One core and one file of screens, as a window and as a site.
section: Start
order: 3
---

An app of both kinds is the [desktop start](/start/desktop) and the [web start](/start/web), and a
small piece that joins them. The tasks example in the repository is the whole of it, and the one to
copy from.

```text typed=tree
core/    core.blood, package.blood          the app, with no interface
app/     screens.blood                      the screens, written once
         shell.blood, main.blood, kit/      the window
web/     vite.config.ts, routes.marrow      the site
         src/routes/, src/marrow/, src/screens/
```

## 1. The core

A Blood package that names no `ui`. It exports four functions to the web, and says so in its manifest:

```blood file=examples/tasks/core/package.blood
```

[The core](/core) says what goes in it.

## 2. The screens

One file in the desktop app, which compiles it as it is. [Screens](/screens) says what it may hold.

## 3. The site

In the web app, add what joins it to a core, by name or by file:

```sh file=site/samples/start-web.sh region=marrow
```

It writes the hooks (`useVm`, `useCore`, `useBack`), the start of the page and a Vite plugin into
`src/marrow/`. Copy `web/contract.marrow` from the repository beside your `vite.config.ts`: it says what
each function of the kit is on the web. Then name your files to the plugin. This is the example's:

```ts file=examples/tasks/web/vite.config.ts line="marrow({" to="})"
```

Outside this repository leave `marrow` out: the plugin then runs the `marrow` on your PATH, which you
build from a clone and put there. This leaves it in the folder:

```sh file=site/samples/start-both.sh region=build
```

A core is linked as WebAssembly with `wasm-ld`, from LLVM's lld or any Rust toolchain; when there is
none, `marrow` says in one line what to install.

## 4. An address for each screen

```text file=examples/tasks/web/routes.marrow
```

And a route file for each: a view model in, a screen out.

```tsx file="examples/tasks/web/src/routes/{-$show}.tsx"
```

## Working on it

Run the desktop app with `blood run`, and the site with Vite's dev server. When a source is saved the
plugin runs `marrow` again. A changed screen keeps the page's state; a changed core loads the page
again. What `marrow` refuses is shown over the last page that was right, with the file, the line and
the cure.
