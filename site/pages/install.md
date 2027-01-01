---
title: Install
line: At the end you have an app of your own, open in a window.
section: Start
order: 1
step: yes
---

Three steps, a few minutes. These pages are written on a Mac with Apple silicon and macOS {{figure macos}} or newer.

## 1. Install

In a terminal:

```sh typed=once
curl -fsSL https://marrowkit.com/install.sh | sh
```

On Windows, in PowerShell, where MarrowKit is young ([what works there](https://github.com/wannabespace/marrowkit/blob/main/docs/SHIPPING.md#windows)):

```sh typed=once
irm https://marrowkit.com/install.ps1 | iex
```

This puts `marrow`, MarrowKit's command, on your computer, once for all your apps. Apps are written in [Blood](https://blood-lang.org), a language: if you do not have it, you are asked, and a yes gets it too. If Apple's tools are missing, it says the one line that gets them.

Then open a new terminal.

`marrow` counts which commands are used, and nothing of yours: [what it counts, and how to turn it off](/statistics).

## 2. Make the app

```sh typed=step
marrow new notes --bare
cd notes
blood run
```

`marrow new` asks two things, the app's name and its identifier: press Enter at each for now. `blood run` then opens a window with a button in it. Cmd+Q closes it.

The folder `notes` holds:

```text typed=tree
main.blood       the program
marrow.json      what the built app is: its name, icon, where it updates from
package.blood    its version, and the packages it uses
marrow           what builds it, at the version this app keeps
AGENTS.md        what a coding agent has to know of it
```

It is a git repository from the start. `package.lock`, `.gitignore` and `.gitattributes` are for Blood and git to read.

Without `--bare` it starts from [a template](/templates) made of the components.

## 3. Write in it

Open `main.blood` in your editor and put this in place of what is there. It is the least a window needs:

{{files 1-window}}

Run it again with `blood run`: the window says Hello.

Next you [give it something to hold](/start/state). If Blood is new to you, [Reading Blood](/start/blood) first has all of it these pages use.

## When it does not work

| It says | Do this |
|---|---|
| `marrow: command not found` | Open a new terminal |
| `blood: command not found` | The same; if it stays, run the line of step 1 again and answer yes |
| anything about a tool that is missing | `marrow doctor` says what your Mac lacks, and how to get it |

You have an app already? [`marrow add`](/packages#in-an-app-you-have) works in it too.
