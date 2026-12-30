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

It stands on `prim`, Data and Blood's `ui`, which `marrow add` brings along.

Works in: a program with a `ui` window, on Mac and Linux.

[Each component, with its picture](https://marrowkit.com/components) · [How the kit is made](../docs/KIT.md)
