# The form of ./marrow

For a program that finds `./marrow` in a project. For an app of your own you need none of it: [marrow](README.md).

Another program may find `./marrow` in a project, ask it what it does and hand it a command. It may count on this, and on
nothing else of the file:

- The first line is `#!/bin/sh`. The second begins with `# marrow 1:`, where 1 is the form; it goes up only when a caller
  that knew the one before would be wrong. Read both lines before running it: it is code of the project's.
- `./marrow --about --json` prints one line of JSON and ends, in a few milliseconds: nothing is built or fetched, and Blood need
  not be there. Members are only ever added.

  ```text
  {"marrow":1,"version":"0.1.0","program":"notes","commands":[{"name":"new","args":"<folder>","does":"…"}, …]}
  ```

- With no word, `help`, `--help` or `-h` it prints its commands, and as `--about` it needs no Blood for it. Every other
  command is run by the marrow of the app's lock, made once into `~/.cache/marrow`: the app's own code need not compile.
- It may be started from any folder; it goes to its own. Pass the arguments whole and in order.
- It takes no process between: the terminal, standard input and output are the caller's, and it ends with the command's own
  exit code. SIGTERM sent to it ends it and what it runs. SIGINT and SIGHUP are to reach its process group, as a
  terminal's do; a step already handed to a tool of macOS may finish by itself.
- Exit codes:

| Code | Means |
|---|---|
| 0 | done |
| 1 | a step or the build failed; what failed said why |
| 2 | refused before anything was made: the message says what to change |
| 3 | not signed in where a command needs it |
| 4 | the other side was not reached: the same command may be tried again |
| 5 | a person has to confirm; kept for that, and given by nothing yet |
| 6 | the project has no window, and marrow makes apps with a window for now |
| 128 + n | ended by signal n |

- With `--json` a command that stops ends with one line: `{"ok": false, "code": 6, "error": "…", "next": "…"}`. Code 6 has two
  members more, `"cause": "noWindow"` and `"kind": "none"`. `doctor --json` that finds nothing missing ends with `{"ok": true, "kind": "window"}`.
- A description that is refused adds `"problems"`, one for each mistake: `{"field": "dmg.width", "line": 12, "code": "low", "why": "it is at least 300"}`.
  `line` is that of `marrow.json`, 0 when it is not known. `code` is `needed`, `short`, `long`, `notPlain`, `notNumber`, `low`, `high`, `notOf`, or `said`: then only the words tell.
- `kind` is `window` when `package.blood` names `ui.app` among its `deps`; `unknown` when it does not and has an `ffi` of its own,
  which may open one; else `none`. `doctor` and `build` stop at `none` before anything runs. The built program has
  the last word: one that links none of AppKit, Cocoa and SwiftUI, on Linux neither X11 nor Wayland, is `none`, and no bundle is laid out. A helper or a tool
  inside an app's bundle is not asked. A window that comes from another package needs `ui.app` named in the app's own `deps` too.

- With `MARROW_TOLD` set to a file's path, what came of a command is written at the end of that file, a line of JSON for each fact, for a caller that
  `./marrow` took the place of. Only these, with no name, path or text of the app in them:

  ```text
  {"added":["dialog","table"]}                                              components and packages, by MarrowKit's names
  {"built":"mac-arm64","signed":"keychain","notarized":true}                signed: none, keychain, variables; for Linux none or key
  {"ended":"build","code":0}                                                last: the command and its exit code
  ```

- `login`, `logout`, `update` and `uninstall`, and `release`, `rollback`, `status` and `ci` of an app whose `"updates"` name MarrowKit Release or are left out, are done by
  the installed `marrow`: `./marrow` starts it with the same words and `MARROW_HANDED=1`, and ends with its exit code. That one hands the four back for `github` and `url`.

`build`, `release`, `ci` and `new .` write the file again when it is not as the pinned version has it, but not where `CI` is set.
