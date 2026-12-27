---
title: Start from one source
line: One core and one file of screens, as a window and as a site.
section: Start
order: 3
---

You start from the tasks example: one command copies it out of the repository into a folder of your own,
where it is an app with nothing left of the repository in it. Then you change it into yours.

You need a Mac with Apple silicon, [Blood](/start/desktop) and Node. A core is linked as WebAssembly with
`wasm-ld`, from LLVM's lld or any Rust toolchain; when there is none, `marrow` says in one line what to
install.

## 1. Make the app

```sh file=site/samples/start-both.sh region=new
```

The folder `myapp` must not be there yet. This is what comes to be in it:

```text typed=tree
core/      core.blood                       the app, with no interface
           package.blood, wasm.blood        what it exports to the web
app/       screens.blood                    the screens, written once
           shell.blood, main.blood, kit/    the window, and the kit as your files
web/       vite.config.ts, routes.marrow    the site
           src/routes/, src/components/     its pages, and the kit's components as your files
           src/marrow/, src/screens/        what marrow writes
marrow     the compiler, which the site's build runs
```

The Blood packages come from Git, each with its own address in the two manifests. What npm brings has
exact versions, those the repository is tested with.

## 2. Run the desktop app

```sh file=site/samples/start-both.sh region=desktop
```

`blood pkg lock` needs the network the first time.

## 3. Run the site

In another terminal:

```sh file=site/samples/start-both.sh region=web
```

The window and the page are the same two screens. Change a word in `app/screens.blood`: the page follows as
you save, and the window has it the next time you run it.

## 4. Make it yours

**The core** is a Blood package that names no `ui`. Its state, its messages and what each screen shows are
in `core.blood`. [The core](/core) says what goes in it.

**The screens** are one file, which the desktop compiles as it is. [Screens](/screens) says what it may hold.

**An address for each screen** is a line in `web/routes.marrow`:

```text file=examples/tasks/web/routes.marrow
```

and a route file: a view model in, a screen out.

```tsx file="examples/tasks/web/src/routes/{-$show}.tsx"
```

**What the site does with its own hands** is in `web/src/tasks.ts`: it keeps the tasks in the browser and shows
what the core asks to be shown. The desktop does the same in `app/store.blood` and `app/shell.blood`.

## Working on it

When a source is saved the site's Vite plugin runs `marrow` again. A changed screen keeps the page's state; a
changed core loads the page again. What `marrow` refuses is shown over the last page that was right, with
the file, the line and the cure.

## A site you have already

Add what joins a site to a core:

```sh file=site/samples/start-web.sh region=marrow
```

It writes the hooks (`useVm`, `useCore`, `useBack`), the start of the page and the Vite plugin into
`src/marrow/`. Copy `web/contract.marrow` from the repository beside your `vite.config.ts`: it says what each
function of the kit is on the web. The plugin then takes the names of your files, as in the
`vite.config.ts` of an app made in step 1, and runs the `marrow` on your PATH when it is given none.
