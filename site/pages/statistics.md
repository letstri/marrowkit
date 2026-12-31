---
title: What marrow counts
line: The installed marrow counts which commands are used. Here is all of it, and how to turn it off.
section: Ship
order: 90
under: yes
---

To know what to work on, the [installed `marrow`](/install#1-install) counts how it is used. The counts go to PostHog, in the EU. It prints nothing about it.

Turn it off in `~/.zshrc`:

```sh typed=once
export DO_NOT_TRACK=1
```

`MARROW_TELEMETRY=0` does the same for `marrow` alone. `./marrow` of an app and the packages count nothing, and neither do the apps you make.

## What is sent

| Event | Holds | When |
|---|---|---|
| `always` | `version` of marrow, `system`, `architecture`, `ci` or not | with each of these |
| `command_run` | `command`: its name from a fixed list, else "other"; `exit` code; `took`: one of five lengths; in a `project` or not | a command ended |
| `installed` |  | marrow ran for the first time, which its installer does |
| `updated` | `from`, `to` | `marrow update` put another version in place |
| `app_created` | `kind`: the template, or bare | `marrow new` |
| `component_added` | `name`, from the kit's own list, else "other" | `marrow add`, each |
| `build_finished` | `where`: here or release; `target`; `signed`: none, keychain, variables, key or release; `notarized` or not; `seconds` | a build ended well |

`always` is no event: those four go with each of the others.

## What is never sent

What you write after a command, but for the names of our own components and templates; names and paths of folders, apps and components of your own; identifiers, accounts and certificates; texts of errors; values of variables; the name of your machine. Your address is not kept, nor a place made of it.

You are a random number, made at the first command and kept in `~/.config/marrow/statistics.json`. `marrow uninstall` removes it. In a CI there is no number, and only `command_run` is sent.

Another process sends the counts once a command has ended, so none is slower for it, and none fails when there is no network.
