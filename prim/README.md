# MarrowKit Components: the behaviour

What people expect of a control, with no look at all: the keyboard, focus, layers, selection, dragging. The components stand on it, and
you can too.

```blood
namespace myapp

@derive(Copy) pub enum Msg { Pick { i: u64 } }

// One Tab stop for the three, and the arrows choose.
pub fn sizes(chosen: u64, mut v: ui.View<Msg>) {
    v.row("sizes", ui.Box { gap: 8.0 }) { mut v =>
        prim.group(mut v)
        for i in 0..3u64 {
            v.button("$i", ["Small", "Medium", "Large"][i], Msg.Pick { i })
            if i == chosen { prim.current(mut v) }
            prim.select_on_arrows(mut v, i, 3, .Both, { to => Msg.Pick { i: to } })
        }
    }
}
```

It needs Blood's `ui`, and nothing of the other libraries but `edit`, a text with undo, which comes along.

Works in: a program with a `ui` window, on Mac and Linux.

[How to use it](https://marrowkit.com/packages/prim)
