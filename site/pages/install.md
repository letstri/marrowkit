---
title: Install and open a window
line: At the end you have an app of your own, open in a window.
section: Begin
order: 2
step: yes
---

You need a Mac with Apple silicon.

## 1. Get Apple's tools

```sh typed=once
xcode-select --install
```

If it says they are already installed, go on.

## 2. Get Blood

```sh typed=once
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
```

It brings the newest Blood; MarrowKit is made with {{figure blood}}. Put the `export` line in `~/.zshrc` too, so that the next terminal finds Blood.

## 3. Get marrow

`marrow` is MarrowKit's command. It starts an app, brings its components, and later builds and signs it.

```sh typed=once
curl -fsSL https://marrowkit.com/install.sh | sh -s -- --path
```

Open a new terminal, so that it finds `marrow`.

## 4. Make the app

```sh typed=step
marrow new notes --bare
cd notes
blood run
```

It asks for the app's name and identifier: press Enter twice for now. Then a window opens with a button in it. Cmd+Q closes it.

```text typed=tree
main.blood       the program
ship.blood       its name and icon, for when you build it
package.blood    its version, and the packages it uses
marrow           what builds it, at the version this app keeps
```

Without `--bare` you get [a bigger app](/guides/app) to take apart.

## 5. Make it yours

Put this in `main.blood`, in place of what is there. It is the least a window needs:

{{files 1-window}}

Run it again with `blood run`: it says Hello.

## When it does not work

| It says | Do this |
|---|---|
| `blood: command not found` | Run the `export` line of step 2 in this terminal |
| `marrow: command not found` | Open a new terminal |
| anything about a tool that is missing | `marrow doctor` says what your Mac lacks, and how to get it |

## By hand

What `marrow new` does, a part at a time, for who wants to see each:

```sh typed=once
blood new notes
cd notes
blood toolchain use {{figure blood}}
blood pkg add ui --allow-ffi --allow-callback=blood_ui_live_relayout_cb
blood pkg add ui.app --allow-ffi
marrow init
```

`ui` and `ui.app` are Blood's own packages for windows. A package may not call macOS until you allow it: that is what `--allow-ffi` and `--allow-callback` do. `marrow init` adds `ship.blood` and `./marrow` to an app that has none.
