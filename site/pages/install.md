---
title: Install and open a window
line: At the end you have an app of your own, open in a window.
section: Begin
order: 2
step: yes
---

You need a Mac with Apple silicon. Windows is early: there the line of step 1 is `irm https://marrowkit.com/install.ps1 | iex`, in PowerShell, and [this is what works](https://github.com/wannabespace/marrowkit/blob/main/docs/SHIPPING.md#windows).

## 1. Install

```sh typed=once
curl -fsSL https://marrowkit.com/install.sh | sh
```

This puts `marrow`, MarrowKit's command, on your computer, once for all your apps. Apps are written in [Blood](https://blood-lang.org): if you do not have it, you are asked, and a yes gets it too. If Apple's tools are missing, it says the one line that gets them.

Then open a new terminal.

## 2. Make the app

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

Without `--bare` it starts from [a template](/templates) made of the components.

## 3. Make it yours

Put this in `main.blood`, in place of what is there. It is the least a window needs:

{{files 1-window}}

Run it again with `blood run`: it says Hello.

## When it does not work

| It says | Do this |
|---|---|
| `marrow: command not found` | Open a new terminal |
| `blood: command not found` | The same; if it stays, run the line of step 1 again and answer yes |
| anything about a tool that is missing | `marrow doctor` says what your Mac lacks, and how to get it |

You have an app already? [`marrow add`](/guides/alone) works in it too.
