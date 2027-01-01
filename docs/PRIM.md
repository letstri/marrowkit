# prim

What people expect of a window and Blood's `ui` leaves to the app: a focus ring for the keyboard alone, focus given back, layers
that close on Escape and on a press outside, text selection, one Tab stop a group, scrolling by keys. It has no look: every
ink, font and radius is a parameter.

## Three choices on one Tab stop

```blood
namespace myapp

// Tab goes to the size that is chosen, the arrows choose another, and a second Tab leaves all three.
pub enum Msg { Pick { i: u64 }, Root { e: prim.RootMsg } }

// How the root makes messages of its own, and knows them again.
impl prim.Rooted for Msg {
    fn root(e: prim.RootMsg) -> Msg { Msg.Root { e: e.clone() } }
    fn as_root(m: Msg) -> Option<prim.RootMsg> { if m is .Root { e } { .Some(e.clone()) } else { .None } }
}

pub struct App { root: prim.Root = prim.Root {}, size: u64 = 0 }

pub fn draw(a: App, mut v: ui.View<Msg>) {
    let sizes = ["Small", "Medium", "Large"]
    v.stack("window", ui.Box { w: .Fill, h: .Fill }) { mut v =>
        prim.root(mut v, a.root, [], { move e => Msg.Root { e } })
        v.row("sizes", ui.Box { gap: 8.0 }) { mut v =>
            prim.group(mut v)
            for i in 0..sizes.len() {
                v.button(sizes[i], sizes[i], Msg.Pick { i })
                if i == a.size { prim.current(mut v) }
                prim.select_on_arrows(mut v, i, sizes.len(), .Both, { to => Msg.Pick { i: to } })
            }
        }
    }
}

pub fn update(mut a: App, move msg: Msg, mut c: ui.Cmds<Msg>) {
    match move msg {
        Msg.Pick { i } => a.size = i
        Msg.Root { e } => { let _ = a.root.on(move e, mut c) }
    }
}
```

## Connecting it: one value and three calls

An app on the kit writes none of this: the kit's `run` holds the root and makes these calls ([the kit](KIT.md)). This is for
an app with a loop of its own. One with no kit and one window calls `prim_app.run`, which is all of it in plain colours.

```blood fragment
// 1. In the app's state.
root: prim.Root = prim.Root {}

// 2. In draw, first in the window's root stack.
prim.root(mut v, a.root, layers(a), { move e => Msg.Root { e } })

// 3. In update; `Msg` has `prim.Rooted`, as above.
Msg.Root { e } => { let _ = a.root.on(move e, mut c) }

// 4. After each frame, with the window's scene; the last three outside its borrow.
let out = a.root.frame(mut scene, prim.FrameIn { now }, layers(a), home)
if out.cursor is .Some(shape) { let _ = window.set_cursor(shape) }
for s in out.announcements { let _ = window.a11y_announce(s.text, !s.assertive) }
for m in out.sends(layers(a), { move e => Msg.Root { e } }) { send(m.clone()) }
if out.again { invalidate() }
runner.set_idle_wait_ms(out.wait_ms(60000))
```

`FrameIn` also takes `still` (Reduce Motion), a press's click count and whether the button is held. Without the last two a press on
nothing does not clear a selection, a double click in a field does not select a word, and a dialog a quick click opens has a ring on its
first control. [A complete program](KIT.md).

## What is open: layers

One list, outermost first. A `prim.Popup` in the state makes its own layer while it is open:

```blood fragment
fn layers(a: App) -> Vec<prim.Layer<Msg>> {
    prim.layers([a.size.layer(.Popover, panel, control, { e => Msg.Size { e } })])
}
```

`panel` is the id of the node that holds all the panel draws, `control` what it hangs from, marked `prim.anchor`. The keyboard goes to what is marked `prim.autofocus(mut v)`, else
to the first control, and back when it closes. `a.size.on(e)` says why it opened or closed (`prim.Why`); an app refuses a close
by not passing the message on.

| Kind | A press outside | Tab | Behind another app |
|---|---|---|---|
| `.Popover` | closes it, and does what it does there | goes in, through and out, which closes it | stays |
| `.Peek` | the same; it also opens after the pointer rests 300 ms on its control | the same | stays |
| `.Menu` | closes it, and nothing more | closes it | closes |
| `.Dialog` | nothing | stays inside | stays |
| `.Beside` | nothing: the page goes on working | goes on | stays |

- While `a.size.busy` is set nothing a person does closes it, until `a.size.done()`.
- After a dialog that opens a panel over itself call `prim.over(mut v, a.root, layers(a), wrap)`, or Escape closes the dialog and
  not the panel.

## Groups: one Tab stop, arrows inside

| Call | On |
|---|---|
| `prim.group(mut v)` | what holds the items |
| `prim.current(mut v)` | the one chosen, where Tab comes |
| `prim.select_on_arrows(mut v, i, n, arrows, pick)` | each item, when an arrow picks (radios, tabs) |
| `prim.group(mut v, .Some(.Across))` | a row whose arrows only move; it needs no `select_on_arrows` |
| `prim.arrows_leave_field(mut v, a.root, wrap)` | a field in a group: Left and Right leave it only at its text's ends |

A control inside an item (a tab's close button) is no Tab stop: give it a key.

## Scrolling and screens

Page Up, Page Down, Home, End and Space scroll the view round the keyboard, else the largest, when nothing is open. A key you
bind with `View.key` is yours.

`prim.screen(mut v)`, on a node keyed by its address, puts the keyboard on that screen's `prim.heading(mut v, takes)` when it changes.
Leave a filter or a tab out of the key, or each is a new screen.

## Marks a view leaves, one call after the node

| Call | Says |
|---|---|
| `text_cursor`, `link_cursor` | selectable text (the I-beam), a link (the hand) |
| `no_ring(resize)` | keeps focus and never gets a focus ring |
| `ring_target` | the part of a control the ring goes around |
| `autofocus` | gets focus when its panel opens |
| `editor_mark(editor)` | an editor the app draws |
| `on_leave(msg)` | the keyboard left this field of `ui`'s own. `root.left(key)` tells it of a component |
| `anchor` | a panel opens from here: `root.rect(id)` |
| `tooltip(text, arrow)`, `named(name)` | a tooltip; a field's name apart from its placeholder |
| `button_keys`, `toggle_keys` | a button of your own (Enter and Space), a switch of your own (Space alone) |
| `focusable_disabled`, `busy` | can do nothing for now; is at work. Both keep their Tab stop |
| `listed`, `pointer_only` | a list to a screen reader; hears the pointer and is no Tab stop |

## Right to left

`Theme { rtl: true }` in the kit, or `direction: .RightToLeft` on the window's root without it, turns the arrows in groups, trees and menus, and `place_at` takes `v.rtl()`. A box placed in
window points needs the style `prim.placed()`. A dock's panes are not mirrored.

## The parts alone

| For | Use |
|---|---|
| lists | `Listing`, `Finder` with `Command` and `Combo`, `visible_rows` (equal rows), `Column` (any height), `Table`, `Pointing` with `row_under` |
| menus | `Menu`, `Context`, `Typeahead` |
| values | `Steps`, `Number`, `Slider`, `Calendar`, `DatePicker`, `DateWords` |
| text | `Selection`, `FieldPress`, `Lines`, `found_in` with `found_shown` (which letters a search found, to mark them) |
| the window | `Tiles` and `Dock`, `Sidebar`, `Divider`, `place_at`, `Focus`, `Scrolls` |
| motion | `Sprung`: a value on a spring, a closed form of the time, so a test reads it at any moment |

`Root` is these, called in the one order that is right. `Root.reveal`, `give`, `toast` and `announce` scroll to a row, move the keyboard, raise a
toast and tell a screen reader. A toast has a `kind`, a `detail`, an `action` (heard by `root.acted`) and a `key`: another with the
same key takes its place, so what was loading becomes its result.

## Lists

`Listing` is the row the keyboard is on and those chosen. Mark what holds the rows `prim.group(mut v)`, put
`prim.list_item` on each row, and take its message with `listing.on(m, items, kind)`, which says what came of it: `Chose`,
`Took`, `Fold`. `ListKind` is how it behaves: one or `several`, the arrows choosing or `manual` (checks), rows that `opens`, a
`tree`. Where only the rows in view are built, build `listing.keeps(items)` too: the keyboard is on them.

## Text selected across rows

A drag selects within one group: a message, an article's part. For groups that read on from one to the next, name them in order,
and again when rows come or go:

```blood fragment
a.root.sel.along(ids)                                        // every row's group, built or not
if !a.root.sel.empty() { hotkeys.on(mut v, hotkeys.ch('c', cmd: true), Msg.Copy) }    // in draw, on the window: Copy is yours
```

`sel.groups()` are the groups reached, in order, and `sel.span(g).text(n, whole)` what is taken of text `n` of one. The drag goes on
after its first row has left the window when `FrameIn` says whether the button is held.

## Values

`Steps` is a range and its grid, counted from its least: `steps.go(value, to)` is where a step leads, and
`step_key(key, mods, axis, rtl)` which step a key asks: an arrow one, Shift or a Page key ten, Option a tenth, Home
and End the ends. `Number` is a field on it: hand it what `on_input` hears (`number.input`), put `number_holds` on
its two buttons, and take its message with `number.on(m, steps, mut a.root, mut c, wrap)`, which says `Change` at every step
and `Commit` once, as the key or the button comes up, on Enter or as the keyboard leaves. `Divider` is the line between two
panes: `divides` draws its hit box, `divider.on(m, room, far)` takes its message, and `Room` says how small and large
the pane goes and whether it folds. `divider.size` is the pane's, 0 folded, and `divider.over` how far past its limits the
pointer pulls, for what is drawn to give a little.

## Tabs and splits

`prim.Tiles` is a layout: groups of tabs, side by side and one over another, each tab a key of the
app's. `Root.dock` lets it be dragged about: a tab, or anything outside it, splits a group at the
edge it is let go nearest, joins it in the middle, goes among its tabs over its strip. It knows where a
drop would land from the frame drawn, holds what is dragged by its key while a list reorders
under it, joins where a split has no room, scrolls a strip that hides tabs, and lets go on Escape,
behind another window and when what was pressed is gone. The app draws the groups, says what they are, sends one
message, and keeps the layout it is answered:

```blood
namespace panes

// A list at the side and a pane of tabs and splits, with no kit: boxes and words.

pub struct App {
    root: prim.Root = prim.Root { dock: prim.Dock { least_w: 200.0, least_h: 120.0 } },
    tiles: prim.Tiles = prim.Tiles {},
}

pub enum Msg { Open { key: str }, Dock { e: prim.DockMsg } }

pub fn update(mut a: App, move m: Msg, mut _c: ui.Cmds<Msg>) {
    match m {
        Msg.Open { key } => a.tiles.show(key, false),
        Msg.Dock { e } => match a.root.dock.on(a.tiles, move e) {
            prim.DockDid.Moved { tiles, .. } => a.tiles = tiles,
            prim.DockDid.Laid { tiles } => a.tiles = tiles,
            _ => {}, // Out: let go out of the window, for the app to open one there or not
        },
    }
}

pub fn draw(a: App, mut v: ui.View<Msg>) {
    let d = a.root.dock
    let at = prim.Area { x: 120.0, w: v.width() - 120.0, h: v.height() }
    v.stack("root", ui.Box { w: .Fill, h: .Fill }) { mut v =>
        v.col("list", ui.Box { w: .Fixed { pt: 120.0 } }) { mut v =>
            for key in ["one", "two", "three"] {
                let open = Msg.Open { key: key.clone() }
                v.button(key, key, open.clone())
                prim.drags(mut v, d, key, key, true, .Some(open), { move e => Msg.Dock { e } })
            }
        }
        v.stack("groups", ui.Box { style: v.style(prim.placed()), w: .Fill, h: .Fill, pad: ui.Insets { left: at.x } }) { mut v =>
            let (boxes, _) = d.layout(a.tiles, at)
            for b in boxes {
                let g = a.tiles.groups[a.tiles.at(b.group) ?? 0].clone()
                v.col("g${b.group}", ui.Box { w: .Fill, h: .Fill, pad: ui.Insets { left: b.x - at.x, top: b.y - at.y } }) { mut v =>
                    v.row("strip", ui.Box { w: .Fixed { pt: b.w }, h: .Fixed { pt: 28.0 }, gap: d.tab_gap }) { mut v =>
                        for i in 0..g.tabs.len() {
                            let pick = Msg.Dock { e: prim.DockMsg.Pick { group: b.group, tab: i } }
                            v.button(g.tabs[i], g.tabs[i], pick.clone())
                            prim.drags(mut v, d, g.tabs[i], g.tabs[i], true, .Some(pick), { move e => Msg.Dock { e } })
                            prim.dock_tab(mut v, b.group)
                        }
                    }
                    prim.dock_strip(mut v, b.group)
                    v.col("body", ui.Box { w: .Fixed { pt: b.w }, h: .Fixed { pt: b.h - 28.0 } }) { mut v => v.text("says", a.tiles.shown_in(b.group), ui.StyleId.none()) }
                    prim.dock_body(mut v, b.group)
                }
            }
            prim.seams(mut v, a.root, a.tiles, at, { move e => Msg.Dock { e } })
        }
        // While something is dragged nothing under it lights; then where it would land: a box of the
        // layout as it will be, or the gap in a strip.
        prim.dock_sheet(mut v, d, { move e => Msg.Dock { e } })
        if d.landing(a.tiles) is .Some(l) {
            v.col("land", ui.Box { style: v.style(prim.placed()), pad: ui.Insets { left: l.x, top: l.y } }) { mut v =>
                v.rect("box", ui.Box { style: v.style(ui.Style { border: .Some(ui.Color.srgb(59u8, 130u8, 246u8, 1.0)), border_w: 2.0 }), w: .Fixed { pt: l.w }, h: .Fixed { pt: l.h } })
                v.decorative()
            }
        }
        if d.busy() { v.key(ui.KeyIn.Escape, ui.Mods {}, Msg.Dock { e: prim.DockMsg.Cancel }) }
    }
}
```

Its frame is `Root.frame`, as above, and nothing more. `a.tiles.text()` is the layout to save and
`prim.parse_tiles(text)` reads it back. The kit's `dock` and `dock_over` are all of this drawn, and
[examples/panes](../examples/panes) is an app on them.

| Call | What it is |
| --- | --- |
| `Dock { gap, least_w, least_h, tab_gap, room_w, room_h, yields }` | the sizes, given once: the least a group is, how large a split may make the window, and how far what lies left of the groups gives way to them |
| `Dock { single: true }` | each group holds one key under a title, with no strip of tabs: in a group's middle what is dropped takes that key's place, or, from another group, the two change places (`tiles.swap(a, b)` for a key or a command) |
| `Dock { rim, cling }` | how near an edge of a group a drop splits it there, in shares of its width and height (a quarter: the middle half both ways joins, and lines from the group's corners to that rectangle's part the four sides); and how many points past such a line the pointer goes before the zone changes (6), so a trembling hand does not flicker. A group with no strip of tabs has its title in its zones |
| `zone_in(x, y, w, h, rim)`, `zone_held(was, x, y, w, h, rim, cling)` | that rule alone |
| `drags(v, dock, key, title, out, click, wrap)` | the control just drawn drags `key`; a press that does not travel is `click` |
| `dock_sheet(v, dock, wrap)` | drawn over everything but the ghost: while something is dragged, nothing under it takes the hover |
| `dock_strip`, `dock_tab`, `dock_body` `(v, group)` | what the node just drawn is |
| `seams(v, root, tiles, at, wrap)` | the dividers and their crossings: pointer, keys, cursor, double click, name |
| `root.seam_lines(tiles, at, me)` | the dividers that show now, to draw |
| `dock.on(tiles, msg)` | in `update`: `Moved`, `Laid`, `Out` or `Nothing` |
| `dock.layout(tiles, at)`, `dock.strip(group, widths, shown, room)` | the groups' boxes; how far a strip is scrolled |
| `dock.dragging()`, `dock.landing(tiles)` | what is under the pointer (`past`: beyond the window's edge; `out`: and may be let go there), and where it would land |
| `dock.dropped(tiles, key, group, zone, at)`, `dock.fits(tiles)`, `dock.least(tiles)` | the same rules, for a command or a key |
| `dock.busy()`, `dock.cancel()` | whether Escape is its own, and calling a drag off |

Where things will be and what a frame shows are apart: `layout`, `landing` and every rule answer with
the first, at once, so a press, a drop or a saved layout never waits. What the pointer changed moves
there; what a key changed, a divider dragged and anything under Reduce Motion is there at once.

`dock.blood`, `flight.blood`, `tiles.blood`, `strip.blood` and `pan.blood` name no `ui`; `dock_ui.blood` shows what another platform has to give them.

While a button is down, ask `ui` nothing by giving it a press of your own (`Scene.dispatch_pick`):
that ends the drag. A drop on another window of the app is not known to it. A seam held as the window goes behind
another stays where it was dragged to.

## Limits

`inside.blood` alone reads parts of `ui` that it does not promise: the laid-out frame, what `ui` remembers between frames, its Tab stops and the
keys bound. An upgrade of Blood can break that file, and its tests say so.
