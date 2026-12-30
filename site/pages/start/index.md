---
title: What MarrowKit is
line: Parts for making a desktop app and giving it to people. This page says whether they are for you.
section: Begin
order: 1
step: yes
---

You write the app in [Blood](https://blood-lang.org), a language that compiles to a native program. MarrowKit brings what Blood leaves to you:

| It gives you | So you do not have to |
|---|---|
| [Components](/components): buttons, menus, dialogs, tables | draw them and make them take the keyboard |
| [Packages](/packages): screens, saved files, background work, tests | write that part again in each app |
| `marrow`, a command | work out how a Mac app is built, signed, packed and updated |

You take what you need. Nothing here has to be used as a whole.

## Is it for you?

| | |
|---|---|
| Yes | You want a native app for Macs with Apple silicon, for Linux or for both, and to own all of its code, down to the buttons. |
| Not now | You need Intel Macs, a phone, a web page, or an API that stays as it is: everything here is 0.x. |

Linux is whole too: apps are built, packed as an AppImage and a .deb, signed and updated there. Their windows have been used by people mostly on macOS so far.

Windows is early: apps run, install and update themselves there in our tests, and no person has used one yet. [What works on Windows](https://github.com/wannabespace/marrowkit/blob/main/docs/SHIPPING.md#windows).

## It will change

Blood is young and changes quickly, and MarrowKit changes with it. Until both reach 1.0, a new version may rename things or ask you to edit your code.

- **Your app does not change by itself.** It keeps the versions written in `package.blood` and `package.lock` until you update.
- **What to edit** is in the [changelog](https://github.com/wannabespace/marrowkit/blob/main/CHANGELOG.md), old name beside new.

[Known limits](/packages#known-limits)

## What you will build

Notes: a list, a screen for each note, saved to a file, tested, then packed as an app that updates itself. It starts as one word in a window and grows a little on each page.

{{frame notes-kept}}

## The path

Read in order. Each page ends with something that runs, and shows the parts that are new. The whole files are at its end, with the new lines marked.

{{path}}

After that, [Advanced](/guides/your-components) is for the day you need it: your own component, [tabs and panes](/components/dock), [how the parts fit together](/packages#how-it-fits-together). [Components](/components) and [Packages](/packages) are for looking things up.
