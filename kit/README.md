# The kit

Components for Blood's `ui` as a folder you copy and own. It stands on `flow`, `edit`, `prim` and on Blood's `ui`, `motion` and `md`.
Every component, with its picture and how to call it: https://marrowkit.com/components.

## Starting an app on it

One command does all of this: [a new app](../README.md#a-new-app). By hand:

1. From a clone, copy `kit/` and `fonts/` into the app. No package holds them, so `blood pkg lock` brings neither.
2. Write `package.blood` as [the README](../README.md#in-an-app-that-exists) has it, with `Dep { name: "motion", source: .Blood }` and
   `Dep { name: "md", source: .Blood }` after `ui.app`.
3. Give the files your namespace: `sed -i '' '1s/^namespace .*/namespace myapp/' kit/*.blood`.
4. Put this in `main.blood`, then `blood pkg lock` and `blood run` from the app's folder, where it finds `fonts`.

```blood
namespace myapp

// A window on the kit: a checkbox, a select whose list opens under it and closes on Escape or
// a press outside, and a button with a tooltip that says "Saved" in a toast.

@derive(Eq)
pub enum Msg { Check, Saved, Kit { e: prim.RootMsg } }

// The kit's components send their own messages in this one variant. Written once.
impl prim.Rooted for Msg {
    fn root(e: prim.RootMsg) -> Msg { Msg.Kit { e: e.clone() } }
    fn as_root(m: Msg) -> Option<prim.RootMsg> { if m is .Kit { e } { .Some(e.clone()) } else { .None } }
}

pub struct App { check: ui.kit.CheckState = ui.kit.CheckState.Unchecked, chosen: Option<u64> = .None }

fn sizes() -> Vec<prim.Entry> { [prim.Entry { label: "Small" }, prim.Entry { label: "Medium" }, prim.Entry { label: "Large" }] }

// `t` is the theme of this frame, `r` the kit's root: what is open over the page, and its toasts.
fn draw(a: App, mut v: ui.View<Msg>, t: Theme, r: prim.Root) {
    v.col("page", ui.Box { w: .Fill, h: .Fill, gap: SPACE_4, pad: ui.Insets.all(SPACE_8) }) { mut v =>
        checkbox(mut v, "check", "Remember me", a.check, .Some(Msg.Check), t)
        select(mut v, "size", "Size", sizes(), a.chosen, 180.0, r, t, placeholder: "Choose a size")
        button(mut v, "save", "Save", .Some(Msg.Saved), t)
        tooltip(mut v, "Saves what you chose")
    }
    // What opens over the page is declared after it.
    select_menu(mut v, "size", sizes(), a.chosen, r, t)
}

fn update(mut a: App, move m: Msg, mut r: prim.Root, mut _c: ui.Cmds<Msg>) {
    match move m {
        Msg.Check => a.check = if a.check is .Checked { ui.kit.CheckState.Unchecked } else { ui.kit.CheckState.Checked },
        Msg.Saved => {
            let _ = r.toast(.Success, "Saved", "")
        }
        // What the kit's parts said: here, whether a row of the select was chosen.
        Msg.Kit { e } => if r.took(e, "size", sizes()) is .Some(at) { a.chosen = .Some(at) },
    }
}

pub fn main() -> u8 {
    // `run` opens the window, loads the fonts from `fonts/` and runs the loop.
    provide { ui.WindowHost } { run("Kit", 480.0, 360.0, App {}, draw, update) }
}
```

`run_each` is `run` with work of your own once a turn: reading, writing, a timer. An app that has to run the window's loop itself
connects the root by hand, as [prim's README](../prim/README.md) shows, and calls the same components by their `_with` names, which
take the value, the rectangles and the wrap that `run` otherwise holds.

## What holds for every component

- **It is unstyled behaviour with a look you own.** What it does (keys, focus, what a screen reader hears) is `prim`'s; how it looks
  is this folder's, which is yours: every colour, size, face and radius comes from `theme.blood` or the component's own file.
- **It is a function**, generic over your message, which is `std.Clone`. The theme comes last among its values.
- **What opens is two calls by one name**: the control where it stands, and its panel after the page, outside any scroll view.
  `update` asks the root what was done: `r.took(e, name, rows)`, `r.answer(e, name)`. Escape, a press outside and the keyboard given
  back are the root's.
- **A view writes no hover or press style.** A look that is missing is a new variant here, with all its states.
- **One that takes a body is `@inline`**, and yours has to be too.

## Changing the look

| To change | Edit |
|---|---|
| colours, type, spacing, heights, fonts | `theme.blood`. Its tests hold each ink against its paper (WCAG), so an unreadable one fails there |
| the corner, dither, marks | `pixel.blood` |
| how things move | `motion.blood` |
| add marks of your own | `r.font(OWN, path)`, then the mark `own.A` is that font's letter A |

## Limits

- `ui` has no role for some of these. A checkbox is told as a switch; a tab and a menu's row as buttons with what they are in
  their words; a menu, progress and a meter as groups.
- Markdown: no footnotes, no italic face, no highlighter, raw HTML shown as written. Dragging a selection is right only
  from left to right.
- The list, the listbox, the tree and the table build only the rows in view; a menu builds all of its rows.
