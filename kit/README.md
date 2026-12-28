# The kit

Components for Blood's `ui`, as a folder you copy: it is no package, so an app copies
`kit/` and owns it. It stands on the packages `flow`, `edit` and `prim` and on Blood's `ui`,
`motion` and `md`, and names nothing else, which `check.sh` proves by building the program below on a copy
of it in another namespace and running the kit's tests there.

`theme.blood` is the tokens: both themes' inks (`Theme.dark()`, `Theme.light()`), the type scale
(`TEXT_*`), spacing (`SPACE_*`), heights (`H_*`) and the faces (`SANS`, `MONO`, …, and `FACES`, each
face's font file). `pixel.blood` is the pixel style's primitives (the grid, the notched corner,
dithered fades and shadows, gauges, bitmap marks), `motion.blood` how everything moves (the springs, the stepped beats and the styles that carry them),
`inline.blood` text in runs laid into lines. The rest is a file a family, its tests beside it:
buttons, chips, fields, rows, alerts and notices, the asking card, tabs, the image viewer, the
suspense boundary, marks and the focus ring, each generic over the app's message type.

`dock.blood` is tabs and splits whole: `dock` draws the groups of a `prim.Tiles` layout with their
tabs, cards and dividers, moving to where a press put them, `dock_over` where what is dragged would land, its ghost, and the sheet that keeps the hover from what lies under it. An app that
draws its own groups uses the parts: `tab`, `tab_strip`, `dock_lines`, `dock_over`. Anything outside
them is made draggable with `prim.drags`.

`page.blood` is a screen's parts: `page` (a centred column `PAGE_W` wide that scrolls, keyed by the
screen's address), `title` (its heading), `list` and `item`. Going to another page puts the keyboard
on its title, or on its first control when it has none; nothing else is
to be called for it.

The base set, a file a family: `check.blood` (checkbox, switch, radio group), `panel.blood` (the
pop-up panel, popover, menu, select, tooltip), `dialog.blood` (dialog, one beside the page, confirmation), `form.blood` (a field
with its label and error, progress, meter, badge, empty state, rule), `number.blood` (a number typed or stepped to), `divider.blood` (the line between two panes, outside a dock), `toast.blood`, `list.blood` (a long
list that builds only the rows in view), `listbox.blood` (a list to choose from by keyboard, and a tree), `tabbed.blood` (tabs over their panels), `toolbar.blood`, `tile.blood` (tiles, segments), `toggle.blood` (toggles). Their state machines are `prim`'s (`Menu`, `Popup`, `Toasts`, `Number`, `Divider`, `Listing`) and Blood's own
(`CheckState`, `TooltipState`); their behaviour is `prim`'s, through one
`prim.Root` in the app's state, connected as the program below does. With it every control here
rings only for the keyboard, gives the keyboard back after a press, and every pop-up closes on
Escape and as a press goes down outside it, and returns the keyboard to what opened it.

What opens over the window is a `prim.Popup` in the app's state: its control sends `Toggle`, and `dialog`,
`confirm` and a `popover`'s buttons send `Close`, each with its reason. `ask.on(e)` says what came of it, and an app
that keeps a message to itself keeps it open:

    Msg.Ask { e } => if a.ask.on(e) is prim.PopupDid.Closed { value: 1, .. } { delete(mut a) }
    Msg.Form { e } => if !(e.why() == .EscapeKey && a.unsaved) { let _ = a.form.on(e) }

A menu is a `prim.Menu` in the app's state, with one message, for a button's menu and a select's list alike:

    // In the page, and after it in the root's stack; `menu_layer` is in the list of layers.
    menu_button(mut v, "file", "", "File", .Outline, .Default, a.file, true, t, { move e => Msg.File { e } })
    menu(mut v, "file", a.file, rows, vp, a.root, 180.0, t.body, t, { move e => Msg.File { e } })
    menu_layer(a.file, root, "file", { move e => Msg.File { e } })

    Msg.File { e } => if a.file.on(move e, rows, mut a.root) is prim.MenuDid.Took { at, .. } { … }

Its rows are one list of `prim.Entry`: a `Submenu` holds the rows right after it that are one `depth` further in, so
`at` says which row was taken however far in it is. A `Check` or a `Radio` that was taken is the app's to turn.
It is a menu as the Mac has them: a press opens it as it goes down, with nothing lit, and may be held and let go on
a row; the arrows pass rows that cannot be taken and stop at the ends; Escape leaves it whole.

A list to choose from is a `prim.Listing` in the app's state, its rows `prim.Item` in the order they show, each with a key of its own:

    listbox(mut v, "files", "Files", b, a.files, items, prim.ListKind { several: true, opens: true }, a.root, w, t, { move e => Msg.Files { e } })

    Msg.Files { e } => match a.files.on(e, items, prim.ListKind { several: true, opens: true }) {
        prim.ListDid.Took { key } => open(mut a, key),
        _ => (),
    }

What is chosen is `a.files.chosen`. In a `tree` an item has a `level` and, when it holds others, whether it is `open`; the app
hands it only those that show, and `ListDid.Fold` says which to open or shut.

A press outside a popover still does what it does there, Tab goes from its control into it and past its last
control out of it, which closes it, and it stays while another app is in front. A menu takes the press, and
closes at Tab and as the window goes behind. A dialog closes by Escape, Cmd+. and its own buttons alone.
A popover whose layer is a `.Peek` opens by the pointer resting on its control too. `dialog_beside` is a dialog the
page goes on working under, for a thing done beside it (find and replace).

As a panel or a dialog opens the keyboard goes to the control in it marked `prim.first(mut v)`, else to its first. A
confirmation marks the safe answer. When what its `yes` begins takes a while, it waits:

    Msg.Ask { e: .Close { value: 1, .. } } => { a.ask.busy = true; begin_delete(mut a) }
    Msg.Ask { e } => { let _ = a.ask.on(e) }
    Msg.Deleted => a.ask.done(),       // or a.ask.busy = false and say why it failed

Nothing a person does closes it meanwhile: `yes` is at work, and `no` is dimmed and keeps its Tab stop.

`markdown.blood` is Markdown (GFM). The app keeps a `Markdown`, which holds the text already read,
and draws it by one call:

    // In the app's state, and when the text comes or changes.
    text: Markdown = Markdown {}
    a.text.set(source)                    // a text that is still coming: a.text.set(so_far, false)

    // In draw: `w` is the column's width.
    markdown(mut v, "text", a.text, w, a.root, t, { m => Msg.Text { m: m.clone() } })

    // In update: what is left is what only the app can do.
    match a.text.on(m, mut a.root, mut c, { m => Msg.Text { m: m.clone() } }) {
        MarkdownDid.Open { href } => {}           // a link, if the app says that it opens
        MarkdownDid.Copy { text, source } => {}   // as it reads, and as it is written: the clipboard is the app's
        MarkdownDid.Tick { source } => {}         // the source with one task ticked, when `ticks` is on
        MarkdownDid.Nothing => {}
    }

A link goes nowhere by itself, nothing is fetched, and raw HTML is shown as it is written, in mono.
A footnote is no part of GFM as `md` reads it and stays the words it is written in. A text that is
still coming is read again only from its last block on, and a line that does not say yet what it is
(the start of a fence, a table's head without its rule) waits for the rest. `tint` is a function of
the app's that colours a fence's code, once as it is read; the kit has no highlighter. Italic words are set
in the medium weight, since the faces have no italic, and selecting by a drag is right only from left
to right.

`markdown_with` takes one closure more, asked at each fence and at each paragraph of images alone: it
draws the block and returns true, or returns false and the kit draws it. So a diagram, a formula or a
picture needs no fork of this file. With Blood's `mermaid` (or `math.tex`) among the app's
dependencies:

    markdown_with(mut v, "text", a.text, w, a.root, t, wrap, { mut v, j, room =>
        let b = a.text.blocks[j]
        if b.lang != "mermaid" || !mermaid.may_draw(b.code) { return false }
        diagram(mut v, b.code, room, t)       // the app's own: mermaid.parse, mermaid.layout, then its shapes
        true
    })

A text is read once, when it is set, and a block not changed is not built again. Past some twenty
kilobytes set `long` and call `a.text.frame(mut scene, id)` after each frame, drawing again when it
says so: only the blocks near what shows are then built, in whatever scroll view the text stands in.

They move by themselves, from `motion.blood`'s springs: a menu the pointer opened fades in as it
rises from its control, one a key opened is there at once, a dialog dims the window under it, a
toast pushes the others up. What goes, goes at once. None makes a press or a key wait, and
`FrameIn { still: true }` (the system's Reduce Motion) leaves only the fades.

When to use which: an error belongs beside what caused it (`labelled`'s error line, an `alert`);
a toast is for something that happened elsewhere and needs no answer (three show, the rest wait, and none
goes while it is looked at or the window is behind); a `confirm` only before
what cannot be undone. A component that takes a `body` is `@inline`, and a new one must be too.

A group of radios, a row of segments or of toggles and a strip of tabs is one Tab stop each, and the
arrows go about in it: nothing is to be called for it but `prim.root`. Tiles, tabs and buttons of a
choice an app lays out itself are a group once it says so: `prim.group(mut v)` first inside what
holds them, `prim.picks` after each.

An app with a dialog calls `prim.over(mut v, root, layers, wrap)` after it, for the same keys
inside it and for a menu that opens over it; a menu taller than the
window scrolls, the row a key lights kept in sight. An icon button's tooltip is for the eye
only: its own label is what a screen reader hears.

Enter and Space press a button once however long they are held, before the window's own Enter. A
checkbox, a switch and a radio take Space alone: Enter goes on to the window, so in a `dialog` it does what
`enter` says, the default button's message (`.None` for a dialog with none). A button that is `busy` keeps
the keyboard and takes no press. Every control finds out whether the keyboard is on it from `Theme.rooted`,
and its message is `std.Clone`.

A list has one highlight, its `lit` row, which the arrows and the pointer both move (`prim.Pointing`,
`prim.row_under`), so `list_row` shows no hover of its own. A row that stands outside such a list, or in
one with no highlight, is `loose`: it fills under the pointer, as a button does.

A field finds out for itself whether it has the keyboard, from `Theme.rooted`, and takes a name for
a screen reader apart from its placeholder. One of several buttons says whether it is the one chosen
with `button_in(…, State { chosen: .Some(on) }, …)`: its pressed fill holds, and a screen reader
hears a radio button. `segments` is the other choice among a few, on one track; `toggles` are a few
things each on or off by itself.

What a screen reader hears is `ui`'s to say, and it has no role for some of these: a checkbox is a
switch, which macOS announces as a checkbox, both with their state; a tab, a menu's row, a list's or a tree's and a select
are buttons, with what they are in their words ("tab, 2 of 5", "shut, level 2, 3 of 7") or their state; `segments` are radio
buttons and `toggles` switches; a menu, progress and a meter are groups. A number field is a text field, its two buttons no Tab stops, as its arrows do the same.

## Starting an app on it

1. From a clone of the toolkit's repository (they are in no package, so `blood pkg lock` brings
   neither), copy `kit/` into the app, and the `fonts` folder (Geist, under the OFL, with its
   `OFL.txt`) beside it. Both are at the repository's root.
2. Write `package.blood` as the repository's README says under Install, with
   `Dep { name: "motion", source: .Blood }` and `Dep { name: "md", source: .Blood }` after its `ui.app` line.
3. Give its files the app's namespace, so its names are bare there:
   `sed -i '' '1s/^namespace .*/namespace myapp/' kit/*.blood` (on macOS).
4. Put the program below in `main.blood`, then `blood pkg lock` and `blood run`, from the app's
   folder, where it finds `fonts`. It registers the faces as its window opens. `blood test` runs the
   kit's tests too.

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
                for s in out.said { let _ = lw.sh.a11y_announce(s.text, !s.loud) }
                r.restore_slot(ix, move lw)
            }
            for m in out.sends(layers(a), { move e => Msg.Root { e } }) { let _ = r.send(mut a, 0u64, m.clone(), update) }
            if out.again { r.invalidate(0u64) }
            // A caret's blink, a tooltip's delay and a toast's end come by the clock alone.
            r.set_idle_wait_ms(out.wait_ms(60000))
        }
        0
    }
}
```

To retheme, change `theme.blood`, where every colour is and nowhere else: `Theme.dark()` and
`Theme.light()`, the scale, `FACES` for other fonts. Its tests hold each ink against the papers it
sits on (WCAG ratios), so a change that leaves a role unreadable fails there first.

`OWN` is a face left for the app's own marks, which the kit has no font for: register a font
there (`r.font(OWN, path)`) and a mark named `own.A` is drawn as the letter A of it, in any ink.

The one rule: a view writes no hover or press style; every interactive look is the kit's. A view
composes components and gives them its messages; a look that is missing is a new variant here,
with its states, never a style at the call site.