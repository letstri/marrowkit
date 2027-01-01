# MarrowKit Prim App

A window for an app that draws its own controls with `prim` and has no components: one call, in plain colours.

```blood
namespace sizes

// What the window can be told: a size was picked, or something of prim's own.
pub enum Msg { Pick(u64), Prim(prim.RootMsg) }

impl prim.Rooted for Msg {
    fn root(e: prim.RootMsg) -> Msg { .Prim(e.clone()) }
    fn as_root(m: Msg) -> Option<prim.RootMsg> { if m is .Prim(e) { .Some(e.clone()) } else { .None } }
}

// Three buttons that act as one control.
fn draw(picked: u64, mut v: ui.View<Msg>) {
    let names = ["Small", "Medium", "Large"]
    v.row("sizes", ui.Box { gap: 8.0, pad: ui.Insets.all(24.0) }) { mut v =>
        prim.group(mut v)
        for i in 0..names.len() {
            v.button(names[i], if i == picked { "${names[i]} ✓" } else { names[i] }, Msg.Pick(i))
            if i == picked { prim.current(mut v) }
            prim.select_on_arrows(mut v, i, names.len(), .Both, { to => Msg.Pick(to) })
        }
    }
}

fn update(mut picked: u64, move msg: Msg, mut _c: ui.Cmds<Msg>) {
    if msg is .Pick(i) { picked = i }
}

pub fn main() -> u8 {
    provide { ui.WindowHost } { prim_app.run("Sizes", 360.0, 100.0, 1, draw, update) }
}
```

It is apart from [prim](../prim) because a window needs the system and `prim` does not.

[The whole program](https://marrowkit.com/packages/prim)
