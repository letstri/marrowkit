# Everything

Every component of the kit on one screen, each under its number and name, working: press, type,
drag, open. It is where to try the kit as a whole and to say what is wrong with it ("14, the date
picker: …"). The list at the side shows one section alone; its first row shows them all.

From the repository's root:

```text
blood pkg lock
blood run everything.main
```

| File | What it holds |
| --- | --- |
| `sections.blood` | the list of what is shown, and the kit's files that are not, each with why |
| `app.blood` | the state, the messages, and `update` |
| `draw.blood` | the screen: a function a group of sections, then what opens over the page |
| `main.blood` | the window, in one call |
| `everything_tests.blood` | the tests (`probe`): each section draws, acts, and answers the keyboard |
| `site.blood`, `site_tests.blood` | the first frame written as static HTML (`snap`); an app needs neither |
| `kit/` | its own copy of the kit, as any app has |

Each section is the least an app writes for that component: a field of the state, a message, an
arm of `update`, a call in `draw`. What opens over the page (a menu, a dialog, a list of
suggestions) is one more call at the end of `draw`, and one line in the arm of `Msg.Kit`.

A file added to `kit/` gets a section here, or a line in `NOT_SHOWN` saying why it has none: the
repository's gate fails without.

```text
blood test examples/everything
```

## Starting from it

It is a showcase, not a starter: an app starts from `examples/tasks`. To run it outside the
repository all the same, copy this folder out, `fonts/` into it, and give it a name of its own:

```text
cp -R examples/everything ../myapp && cp -R fonts ../myapp/ && cd ../myapp
sed -i '' '1s/^namespace .*/namespace myapp/' *.blood kit/*.blood      # on macOS
```

Then replace `package.blood` by the one under In an app that exists in the repository's README, with
`Dep { name: "motion", source: .Blood }`, `Dep { name: "html", source: .Blood }` and
`Dep { name: "md", source: .Blood }` more among its `deps`. Without the static page:

```text
rm site.blood site_tests.blood
sed -i '' '/site/d' main.blood
```
