---
title: MarrowKit Release
line: Sign, notarize and deliver your desktop app. Updates included. You build it, and your code is never run there.
section: Ship
order: 14
---

{{open release}}

{{way}}

## What you get

- **A signed app.** It is signed as yours and checked by Apple, so it opens on other people's Macs.
- **One link for your site.** `https://dl.marrowkit.com/d/<organisation>/<app>/latest` gives each visitor the file for their system, or a page to choose where the browser does not tell. An Intel Mac and an Apple one get the same Mac file, since a browser does not tell them apart. Exact links stay beside it: `…/latest/mac-arm64/dmg`, and so on.
- **Updates.** Installed copies fetch the next version from the same place.
- **Your code stays yours.** Only the finished build is sent, never the source, and nothing in it is run.
- **Your certificate stays safe.** It is kept encrypted and never shown again. What it may sign, you confirm with a passkey, such as Touch ID.

## Release to a few first

{{share}}

## How to begin

{{cards}}

## What works today

| For | Today |
|---|---|
| Macs with Apple silicon, macOS {{figure macos}} or newer | Yes |
| Linux | Yes |
| Windows | Early |
| Intel Macs | Not yet |
| Programs without a window | Not yet |

The app has to be written in Blood. It may be made without MarrowKit's components.
