# MarrowKit Components

Unstyled primitives for native desktop apps. The behaviour is ours, the look is yours: `marrow add button` copies the files into your app.

```blood
namespace myapp

@derive(Eq) pub enum Msg { Add, Kit { e: prim.RootMsg } }

impl prim.Rooted for Msg {
    fn root(e: prim.RootMsg) -> Msg { Msg.Kit { e: e.clone() } }
    fn as_root(m: Msg) -> Option<prim.RootMsg> { if m is .Kit { e } { .Some(e.clone()) } else { .None } }
}

fn draw(n: u64, mut v: ui.View<Msg>, t: Theme, _r: prim.Root) { button(mut v, "add", "Pressed $n times", .Some(Msg.Add), t) }

fn update(mut n: u64, move m: Msg, mut _r: prim.Root, mut _c: ui.Cmds<Msg>) { if m is .Add { n += 1 } }

pub fn main() -> u8 { provide { ui.WindowHost } { run("Counter", 320.0, 200.0, 0u64, draw, update) } }
```

A component keeps its own value, and is made of parts that hold whatever you draw:

    accordion(mut v, "faq", r) { mut v =>
        accordion_item(mut v, "ship", t) { mut v =>
            accordion_trigger(mut v, t) { mut v => … }
            accordion_content(mut v, r) { mut v => … }
        }
    }
    accordion_of(mut v, "faq", ["Do you ship abroad?"], r, t) { mut v, i => … }   // the same, when words are enough

Every one takes, in this order: the view `v`, a `key` that is one among its siblings, a `name` for a screen reader, `w` and `h`, the root `r`, the theme `t`, options by name, and its block. `msg` is what a press sends, `.None` for nothing.

It stands on `prim`, Data and Blood's `ui`, which `marrow add` brings along.

Works in: a program with a `ui` window, on Mac and Linux.

[Each component, with its picture](https://marrowkit.com/components) · [How the kit is made](../docs/KIT.md)
