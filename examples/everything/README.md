# Everything

Every component of the kit and every call of `native` on one screen, each in a section with its
number, its name and a line of what to try. It is where to try MarrowKit as a whole and to say
what is wrong with it by number ("14, the date picker: …"). The list at the side shows one
section alone; its first row shows them all.

```text
cd examples/everything
blood run
```

(`blood run everything.main` from the repository's root does the same.)

| Sections | What they are |
| --- | --- |
| 1 to 43 | the components, in the order of `sections.blood` |
| 44 to 57 | the system (`native`): windows, menus, the tray, notifications, the Dock's icon, secrets, files, dropping, the clipboard, one copy and links, start at login, awake, a shortcut from anywhere, facts |
| 58 and 59 | two forms (`form`, `valid`): a sign-up, and one with a list that grows |

The numbers stay: a new section goes to the end of the last list.

Nothing touches your Mac before you press its button: the tray's icon, a notification, the
keychain (one item, "token", which Drop it removes), the Trash (a file the example made itself, in
the temporary folder), starting at login and the shortcut from anywhere are each a press. What
it does by itself is what any app does: a File menu in the menu bar, and remembering where its
window was.

## As an application

Notifications, starting at login, and opening by a link or a file need the packed application:

```text
cd examples/everything
./marrow build --app
open dist/Everything.app
```

It is signed for this Mac alone. A section that needs it says so.

## Its files

| File | What it holds |
| --- | --- |
| `sections.blood` | the components' sections, and the kit's files that have none, each with why |
| `system.blood` | the system's sections, with what each button and each answer does |
| `forms.blood` | the two forms, whole: fields, values, what is wrong, messages, drawing |
| `calls.blood`, `alone.blood` | every call to `native`, a function each; the site's pages show them |
| `app.blood` | the state, the messages, and `update` |
| `draw.blood` | the screen: a function a group of sections, then what opens over the page |
| `main.blood` | the window and its loop |
| `ship.blood`, `marrow` | what it is as an application, and the command that builds it |
| `everything_tests.blood`, `system_tests.blood`, `forms_tests.blood` | the tests (`probe`): each section draws, acts, and answers the keyboard |
| `site.blood`, `site_tests.blood` | the first frame written as static HTML (`snap`); an app needs neither |
| `kit/` | its own copy of the kit, as any app has |

Each component's section is the least an app writes for it: a field of the state, a message, an
arm of `update`, a call in `draw`. What opens over the page (a menu, a dialog, a list of
suggestions) is one more call at the end of `draw`, and one line in the arm of `Msg.Kit`.

A file added to `kit/` gets a section here, or a line in `NOT_SHOWN` saying why it has none: the
repository's gate fails without.

```text
blood test examples/everything
```

It is a showcase, not a starter: an app starts from `examples/tasks`, or with `marrow new`.
