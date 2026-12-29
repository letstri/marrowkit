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

// A window on the kit with the root connected: a button with a tooltip, a checkbox, and a menu
// that opens under a select, closes on Escape or a press outside, and gives the keyboard back.

@derive(Eq)
pub enum Msg { Check, Size { e: prim.MenuMsg }, Saved, Root { e: prim.RootMsg } }

pub struct App { root: prim.Root = prim.Root {}, check: ui.kit.CheckState = ui.kit.CheckState.Unchecked, size: prim.Menu = prim.Menu {}, chosen: Option<u64> = .None }

fn sizes() -> Vec<prim.Entry> { [prim.Entry { label: "Small" }, prim.Entry { label: "Medium" }, prim.Entry { label: "Large" }] }

/// What is open over the window, outermost first: the one list the root needs.
fn layers(a: App) -> Vec<prim.Layer<Msg>> { prim.layers([menu_layer(a.size, ui.key("root"), "size", { move e => Msg.Size { e } })]) }

fn draw(_w: u64, a: App, mut v: ui.View<Msg>) {
    let t = Theme.dark().rooted(a.root)
    let vp = ui.Rect.new(0.0, 0.0, v.width(), v.height())
    v.stack("root", ui.Box { w: .Fill, h: .Fill, style: v.style(ui.Style { bg: .Some(t.body) }) }) { mut v =>
        prim.root(mut v, a.root, layers(a), { move e => Msg.Root { e } })
        v.col("page", ui.Box { w: .Fill, h: .Fill, gap: SPACE_4, pad: ui.Insets.all(SPACE_8) }) { mut v =>
            checkbox(mut v, "check", "Remember me", a.check, .Some(Msg.Check), t)
            select(mut v, "size", "Size", a.size, sizes(), a.chosen, "Choose a size", 180.0, t, { move e => Msg.Size { e } })
            button(mut v, "save", "", "Save", .Primary, .Default, .Some(Msg.Saved), t)
            tooltip(mut v, "Saves what you chose")
        }
        select_menu(mut v, "size", a.size, sizes(), a.chosen, vp, a.root, t, { move e => Msg.Size { e } })
        toasts(mut v, "toasts", a.root, t, { move e => Msg.Root { e } })
        tip_layer(mut v, a.root, vp, t)
        if a.root.ring_at is .Some(at) { focus_ring(mut v, at, t) }
    }
}

fn update(mut a: App, move m: Msg, mut c: ui.Cmds<Msg>) {
    match move m {
        Msg.Check => a.check = if a.check is .Checked { ui.kit.CheckState.Unchecked } else { ui.kit.CheckState.Checked },
        Msg.Size { e } => if a.size.on(move e, sizes(), mut a.root) is prim.MenuDid.Took { at, .. } { a.chosen = .Some(at) },
        Msg.Saved => {
            let _ = a.root.toast(.Success, "Saved", "")
        }
        // All the root has to say. What `on` returns is what the keyboard left, for an app that
        // ends something on a blur.
        Msg.Root { e } => {
            let _ = a.root.on(move e, mut c)
        }
    }
}

pub fn main() -> u8 {
    provide { ui.WindowHost } {
        let r = ui.app.Runner.open<u64, Msg>()
        defer r.close()
        for f in FACES { r.font(f.0, "fonts/${f.1}") }
        let a = App {}
        while r.next(mut a, { _a, mut sh => sh.window(0u64, "Kit", 480.0, 360.0) }, draw, update) {
            // After each frame: the root reads the scene once.
            let .Some(ix) = r.find_slot(0u64) else { continue }
            let out = prim.FrameOut {}
            if move r.take_slot(ix) is .Some(lw) {
                out = a.root.frame(mut lw.session.scene, prim.FrameIn { now: std.perf.now_ns().to_i64() }, layers(a), ui.Id.none())
                if out.cursor is .Some(shape) { let _ = lw.sh.set_cursor(shape) }
                for s in out.announcements { let _ = lw.sh.a11y_announce(s.text, !s.assertive) }
                r.restore_slot(ix, move lw)
            }
            for m in out.sends(layers(a), { move e => Msg.Root { e } }) { let _ = r.send(mut a, 0u64, m.clone(), update) }
            if out.again { r.invalidate(0u64) }
            // A caret's blink, a tooltip's delay and a toast's end come by the clock alone.
            r.set_idle_wait_ms(out.wait_ms(60000))
        }
        0 // the exit code: no error
    }
}
```

Leave out no part of the loop: without `out.announcements` a toast is silent to a screen reader, without `out.sends` nothing the root
says reaches `update`, and without `set_idle_wait_ms` a caret does not blink and a toast does not go.

## What holds for every component

- **It is a function**, generic over your message, which is `std.Clone`. The theme comes last among its values.
- **It needs `prim.root` in `draw`**, and the theme from `Theme.rooted(a.root)`: from these come the ring, one Tab stop a group,
  Escape, and the keyboard given back.
- **What opens has a value in your state, a call last in the root stack, and a layer** in the one list `layers(a)`.
- **After a dialog** call `prim.over(mut v, root, layers, wrap)`, for a menu that opens over it.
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
