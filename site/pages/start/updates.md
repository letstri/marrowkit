---
title: Update it
line: At the end a copy people already have fetches your next version and offers to restart into it.
section: Ship
order: 12
step: yes
---

Skip this page if people will download new versions themselves. It works only in a signed app.

## Say where to look

One line more in [`marrow.json`](/marrow#marrow-json), the file in your app's folder that describes it. It is one of three:

| Line | Where versions are |
|---|---|
| `"updates": { "marrowkit": "…" }` | [MarrowKit Release](/release). `marrow release` writes it for you |
| `"updates": { "github": "owner/repository" }` | your public repository: [with no service of ours](/guides/github) |
| `"updates": { "url": "https://example.com/notes/" }` | a folder on a server of yours |

Here it is a server:

```json file=examples/path/9-updates/marrow.json
```

## Look for it

First thing in `main`: a new version is put in place by the same program, started again for that alone.

```blood file=examples/path/9-updates/main.blood line="provide { std.sys.Host }"
```

Then once before the loop, and in each turn of it:

```blood file=examples/path/9-updates/main.blood line="let updates"
```

```blood file=examples/path/9-updates/main.blood line="if updates.tick" until="turn.wait_ms = updates"
```

It looks 20 seconds after the app starts and every six hours (sooner again after a look that reached nobody, and soon after the computer wakes), and proves that you made what it found. A version that is ready is what starts the next time the app is opened; the button restarts into it at once. The window only shows what it says:

```blood file=examples/path/9-updates/app.blood line="if !a.news" until='v.row("tools"'
```

## Build it

Copy these over yours, with your own address in `marrow.json`:

{{files 9-updates}}

```sh typed=step
marrow build
```

The app in `dist` is the one of [Build the app](/start/app), and now it looks for the next version. [Release it](/release) as before.

## Send a version

1. Raise `version` in `package.blood`.
2. Run `marrow release`.

With MarrowKit Release that is all, and it can go [to a few people first](/release#release-to-a-few-first). On GitHub, publish the draft it made. On a server of yours, put the files it names in the folder there, over the old ones:

```text typed=tree
Notes-0.2.0-arm64.zip           the new version
latest-mac-arm64.json           says that there is one
latest-mac-arm64.json.sig       proves that you said so
```

That is the whole path: Notes is an app that people have and that you can improve. For a bigger app to read, with a sidebar, a command menu and dates: [the tasks example](https://github.com/wannabespace/marrowkit/tree/main/examples/tasks).
