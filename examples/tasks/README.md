# Tasks

A task list, to read and to start an app from. What it does is apart from how it looks: `core.blood` names no window,
so its tests need none.

Read the files in this order:

| File | What it holds |
| --- | --- |
| `core.blood` | the app itself: the screens and their addresses (`route`), the tasks and the draft as signals with a memo that counts (`rx`), what can happen (`Act`), what is then done outside (`Effect`), and what each screen shows (`ListVm`, `OneVm`) |
| `screens.blood` | the two screens, made of the kit's components; they compute nothing |
| `panels.blood` | what stands beside the screens and over them: the lists at the side, the command menu (Cmd+K), a task's own menu (a secondary press) and the day it is due; each may be taken out |
| `app.blood` | the window around them: where the app is (`route.History`), whether the file is read (`flow.Resource`), focus and toasts (`prim.Root`), the theme |
| `store.blood` | the tasks as a file, read as a message and written when an effect says they changed |
| `main.blood` | the window loop: read the file when it is due, write it, give `prim.Root` its frame |
| `core_tests.blood` | what the core does with each message |
| `app_tests.blood` | the window's tests, which type and press as a person does (`probe`) |
| `gallery.blood`, `site.blood`, `site_tests.blood` | the kit's components in one window, that window and the app's written to files (`snap`), and their tests; an app needs none of them |
| `ship.blood`, `icon.png`, `marrow` | what it is as an application, its icon, and the command that builds it: `./marrow release` |
| `kit/` | its own copy of the kit, as any app has |

From the repository's root:

```text
blood pkg lock
blood test examples/tasks               # its tests, and the kit's
blood run tasks.main                    # the window
blood run tasks.main -- --site dist     # its frames as static HTML, in dist/
```

In a copy of its own (below) `blood run` alone is enough. The first `blood pkg lock` needs the
network, to fetch Blood's own packages.

The tasks are kept in `.tasks/tasks.json` in the folder it runs in, and by the application in its folder in
`Library/Application Support`.

## Starting from it

One command does all of this section, with an icon, a workflow and the lock:
`examples/tasks/marrow new ~/code/myapp --name "My App" --id com.example.myapp`, after `blood pkg fetch` once. By hand, copy this folder out of the
repository, `fonts/` into it, and give it a name of its own:

```text
cp -R examples/tasks ../myapp && cp -R fonts ../myapp/ && cd ../myapp
sed -i '' '1s/^namespace tasks/namespace myapp/' *.blood kit/*.blood      # on macOS
sed -i '' 's/tasks.ship/myapp.ship/' marrow && sed -i '' 's|../../fonts|fonts|' ship.blood
```

Then replace `package.blood` by the one under Install in the repository's README, with
`Dep { name: "motion", source: .Blood }`, `Dep { name: "html", source: .Blood }` and
`Dep { name: "md", source: .Blood }` more among its `deps`. `blood pkg lock`, `blood test` and
`blood run` work there. Without the gallery and the static frames it is a smaller start:

```text
rm gallery.blood site.blood site_tests.blood
sed -i '' '/site/d' main.blood      # on macOS
```

## The static frames

Nothing on them presses. They are set in a fixed-width font, which the
frames were measured for, so the words fit their boxes; in the window the kit's own font is used.
