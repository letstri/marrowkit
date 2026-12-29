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
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version {{figure blood}}
export PATH="$HOME/.blood/bin:$PATH"
```

Put the `export` line in `~/.zshrc` too, so that the next terminal finds Blood. This version is the one MarrowKit is made with; a newer one does not work yet.

## 3. Make the app

```sh typed=step
blood new notes
cd notes
blood toolchain use {{figure blood}}
blood pkg add ui --allow-ffi --allow-callback=blood_ui_live_relayout_cb
blood pkg add ui.app --allow-ffi
```

`ui` and `ui.app` are Blood's own packages for windows. A package may not call macOS until you allow it: that is what `--allow-ffi` and `--allow-callback` do.

## 4. Open a window

Put this in `main.blood`, in place of what is there:

{{files 1-window}}

```sh typed=step
blood run
```

A window opens and says Hello. Cmd+Q closes it.

## When it does not work

| It says | Do this |
|---|---|
| `blood: command not found` | Run the `export` line of step 2 in this terminal |
| `pins Blood`, `raise the pin` | Another version of Blood is installed: run step 2 as it stands |
| `requires` a flag such as `--allow-ffi` | Copy the whole line: the flags belong to it |
