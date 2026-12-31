# The kit

Components for Blood's `ui` as a folder you copy and own. It stands on `async`, `edit`, `prim` and on Blood's `ui`, `motion` and `md`.
Every component, with its picture and how to call it: https://marrowkit.com/components.

## Starting an app on it

`marrow new myapp` makes [a new app](../README.md) on it. In an app you have, `marrow add button checkbox menu toaster` copies
the files with the packages they need, and `main.blood` is then as this:

```blood
namespace myapp

// A window on the kit: a checkbox, a select whose list opens under it and closes on Escape or
// a press outside, and a button with a tooltip that says "Saved" in a toast.

@derive(Eq)
pub enum Msg { Saved, Kit { e: prim.RootMsg } }

// The kit's components send their own messages in this one variant. Written once.
impl prim.Rooted for Msg {
    fn root(e: prim.RootMsg) -> Msg { Msg.Kit { e: e.clone() } }
    fn as_root(m: Msg) -> Option<prim.RootMsg> { if m is .Kit { e } { .Some(e.clone()) } else { .None } }
}

// `t` is the theme of this frame, `r` the kit's root: it keeps the values of the components, what is
// open over the page, and the toasts.
fn draw(_a: (), mut v: ui.View<Msg>, t: Theme, r: prim.Root) {
    v.col("page", ui.Box { w: .Fill, h: .Fill, gap: SPACE_4, pad: ui.Insets.all(SPACE_8) }) { mut v =>
        checkbox_of(mut v, "remember", "Remember me", r, t)
        select_of(mut v, "size", "Size", ["Small", "Medium", "Large"], 180.0, r, t, start: "Medium")
        button(mut v, "save", "Save", .Some(Msg.Saved), t)
        tooltip(mut v, "Saves what you chose")
    }
}

fn update(mut _a: (), move m: Msg, mut r: prim.Root, mut _c: ui.Cmds<Msg>) {
    if m is .Saved { r.toast("Saved", kind: .Success, detail: r.value<str>("size") ?? "") }
}

pub fn main() -> u8 {
    // `run` opens the window and runs the loop.
    provide { Desktop } { run("Kit", 480.0, 360.0, (), draw, update) }
}
```

`run_each` is `run` with work of your own once a turn: reading, writing, a timer. An app that has to run the window's loop itself
connects the root by hand, as [prim's README](PRIM.md) shows, and calls the same components.

## Parts

A component is made of its parts, and a part holds whatever you draw:

| Name | What it is |
|---|---|
| `<component>` | the whole, with a block that holds the rest: `accordion`, `tabs`, `radio_group` |
| `<component>_<part>` | a part: `trigger`, `content`, `item`, `group`, `label`, `separator`, `description`, `footer`, `close`, `empty` |
| `<component>_of` | the short form, where a list of words says it all. It is written over the parts |

Plain words in a part are `body_text`: they are in the size, face and place of the kit's own. A part finds its component by what it stands in: only the whole takes a name. What opens over the window is two halves by one
key, the trigger in the page and the content after it, outside any scroll view: `ui` cannot draw a child anywhere but in its parent.
A mistake in this is said in red over the window of an app run from its source, for as long as it holds. An installed
app says it in its log alone.

## Values

A component keeps its value in the root, from `start`, so an app that does not care writes no field, no message and no arm in `update`.

| To | Write |
|---|---|
| read it, set it, begin again | `r.value<T>(key)`, `r.set(key, x)`, `r.forget(key)` |
| hear of it, in `update`'s arm of the root's messages (`Msg.Kit { .. }`) | `r.changed<T>(key)`, and `r.why()` for what changed it |
| refuse it | `r.refuse()` |
| keep it yourself | give the component `value: .Some(x)`, and take the new one from `r.changed` |

It lives as long as `draw` calls for its place: also in a panel that is shut, a tab that is not shown and a row that is scrolled away.
The first frame that calls for it no more (another screen, an `if` of yours) drops it. A key is one in the window.

## Sizes

Every control of a size is as tall as any other: 24, 28, 32 or 36 points. Say it once for all that stand side by side:

    button_group(mut v, "bar", "Notes", t, size: .Sm) { mut v, move t =>
        search_field(mut v, "find", "Find", r, t) { mut _v => }
        button(mut v, "new", "New", .Some(Msg.New), t)
    }

`toolbar` is the same with one Tab stop. A size of the control's own wins, and `Theme.size` sets it for a whole window.

## What holds for every component

- **It is unstyled behaviour with a look you own.** What it does (keys, focus, what a screen reader hears) is `prim`'s; how it looks
  is this folder's, which is yours: every colour, size, face and radius comes from `theme.blood` or the component's own file.
- **It is a function**, generic over your message. Its values come in one order: the view `v`; its `key`, one among its siblings; its
  `name`, which a screen reader hears; what else it shows; its size `w`, `h`; its message; the root `r`; the theme `t`; options by name; its block.
- **A view writes no hover or press style.** A look that is missing is a new variant here, with all its states.
- **One that takes a body is `@inline`**, and yours has to be too.

## Changing the look

The look is one value of `Theme`: ten colours, a radius, the faces, the size of the controls and the side it reads from. There are two, for light and
for dark, and `run` draws the one the person has the system in, from the first frame and as soon as they change it. Where they have it increase
contrast, borders and quiet words are stronger by themselves. Change the two in `theme.blood`, or write two more:

```blood
namespace myapp

// A look of its own, a setting for light and dark, and that setting kept for the next start.

fn day() -> Theme { Theme { accent: ui.Color.from_rgb(0x1f6f43, 1.0), radius: 4.0, ..Theme.light() } }
fn night() -> Theme { Theme { accent: ui.Color.from_rgb(0x7fd6a4, 1.0), radius: 4.0, ..Theme.dark() } }

test "both looks can be read" {
    for t in [day(), night()] { assert std.text.join(theme_faults(t), ", ") == "" }
}

@derive(Eq)
pub enum Msg { Kit { e: prim.RootMsg } }

impl prim.Rooted for Msg {
    fn root(e: prim.RootMsg) -> Msg { Msg.Kit { e: e.clone() } }
    fn as_root(m: Msg) -> Option<prim.RootMsg> { if m is .Kit { e } { .Some(e.clone()) } else { .None } }
}

fn draw(_a: (), mut v: ui.View<Msg>, t: Theme, r: prim.Root) {
    v.col("page", ui.Box { pad: ui.Insets.all(SPACE_8) }) { mut v => scheme_of(mut v, "theme", 240.0, r, t) }
}

pub fn main() -> u8 {
    provide { Desktop, std.sys.Host } {
        let kept = native.Kept { dir: "/tmp/marrowkit-look" }
        let was = match kept.read("scheme") {
            "light" => Scheme.Light,
            "dark" => Scheme.Dark,
            _ => Scheme.System
        }
        run_each("Look", 480.0, 360.0, (), draw, { mut _a, move _m, mut _r, mut _c => () }, { mut _a, mut turn =>
            // It is written only when it is another.
            let word = match turn.scheme { .Light => "light", .Dark => "dark", .System => "" }
            let _ = kept.save("scheme", word)
        }, light: day(), dark: night(), scheme: was)
    }
}
```

`theme_faults` holds each colour of words against what they lie on (WCAG) and names what cannot be read. For several looks, a `select_of` with their names, and
`turn.light` and `turn.dark` in `each`: `examples/everything` has three.

| To change | Edit |
|---|---|
| colours, the corner, faces, spacing, heights | `theme.blood` |
| icons, which are the system's | the one function in `icon.blood` |
| how things move | `motion.blood`; `goes` moves a number of yours the same way |

## Its names and yours

The copy is in your app's namespace, so your app and the kit cannot both have a `Tab`: Blood says `duplicate_definition`, and
where the two are. Put yours in a namespace of its own, a file that begins `namespace app.mail`: there it is `Tab`, and in the
rest of the app `mail.Tab`. [An example](../examples/tasks/names_tests.blood). Or rename the kit's: it is your code.

A name of one common word is a component (`tab`, `table`, `list`) or a thing every app gives one (`Row`, `Tab`, `Notice`, `Ask`,
`Turn`, `Theme`, `Scheme`, `Faces`). All else begins with what it belongs to.

## Limits

- `ui` has no role for some of these. A checkbox is told as a switch; a tab and a menu's row as buttons with what they are in
  their words; a menu, progress and a meter as groups.
- Markdown: no footnotes, no italic face, no highlighter, raw HTML shown as written. Dragging a selection is right only
  from left to right.
- The list, the listbox, the tree and the table build only the rows in view; a menu builds all of its rows.
