---
title: Marrow
code: marrow
line: It builds your app, signs it and packs it for download. Every command, and what you may write in marrow.json.
section: Libraries
order: 28
---

`marrow` is [installed once](/install#1-install), for all your apps. In an app's folder it runs that app's own `./marrow`, at the version the app keeps. The installed one [counts which commands are used](/statistics).

## Commands

{{include docs/MARROW.md#The command}}

## marrow.json

`marrow.json` is a small file in your app's folder, beside `main.blood`. It says what your app is once people install it: its name, its icon, the systems it is for, and where it looks for updates. `marrow` reads it each time it builds. Your app itself never does.

You do not write it from nothing: `marrow new` puts it in a new app, and `marrow new .` in one you have. To change something, add or change a line. Then `marrow doctor` says whether it is right, and names the line that is not.

`name` and `id` are needed; the rest may be left out:

{{include docs/MARROW.md#An example}}

### Where updates come from

{{include docs/MARROW.md#Where updates come from}}

### Patterns, hooks and entitlements

{{include docs/MARROW.md#Patterns, hooks and entitlements}}

### A real app's file

[Final](https://final.marrowkit.com) is an app for the Mac, made with MarrowKit. This is [its `marrow.json`](https://github.com/wannabespace/final/blob/main/marrow.json), whole:

```json typed=once
{
  "$schema": "https://marrowkit.com/marrow.schema.json",
  "name": "Final",
  "id": "com.wannabespace.final",
  "updates": { "marrowkit": "wchq0tw3ykrv" },
  "systems": ["mac"],
  "icon": "assets/brand/Final.icns",
  "category": "public.app-category.developer-tools",
  "resources": [
    { "from": "assets/fonts", "to": "assets/fonts" },
    { "from": "THIRD_PARTY_NOTICES.md" },
    { "from": "servers/final-linux-*", "to": "servers" },
    { "from": "servers/build", "to": "servers" },
    { "from": "servers/code", "to": "servers" }
  ],
  "helpers": [
    {
      "name": "final-dictation",
      "file": "servers/final-dictation",
      "entitlements": { "com.apple.security.device.audio-input": true }
    }
  ],
  "entitlements": { "com.apple.security.device.audio-input": true },
  "usage": {
    "NSMicrophoneUsageDescription": "Final listens only while you dictate a prompt. What you say is written down on this Mac and never leaves it."
  },
  "hooks": [
    { "at": "before-build", "run": ["sh", "chat/dictation/build.sh", "--stale"] },
    { "at": "before-build", "run": ["sh", "headless/build.sh", "--stale"] },
    {
      "at": "after-bundle",
      "run": ["sh", "-c", "mkdir -p \"$MARROW_BUNDLE/Contents/Library/LaunchAgents\" && cp assets/login/com.wannabespace.final.login.plist \"$MARROW_BUNDLE/Contents/Library/LaunchAgents/\""]
    }
  ]
}
```

- `resources` puts its fonts and its programs for Linux inside the app.
- `helpers` is a second program it carries, for dictation. It is signed with the app.
- `entitlements` and `usage` let it ask for the microphone. The person reads the sentence in `usage`. An app that uses no microphone, camera or the like needs neither.
- `hooks` are its own commands: two build what goes into `resources` and `helpers`, and the last one adds a file before the app is signed.

## Every field

{{every field}}

## Exit codes

For a script that calls `marrow`:

{{include docs/MARROW.md#Exit codes}}

## Limits

{{include docs/MARROW.md#Limits}}
