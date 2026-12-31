# MarrowKit Testing

Press, type and read a window in a test, with no window open.

```blood
namespace counter

@derive(Copy, Eq, Show) pub enum Msg { Add }
@derive(Copy, Eq) pub struct Counter { n: u64 = 0 }

impl ui.App<Msg> for Counter {
    fn draw(s: Counter, mut v: ui.View<Msg>) { v.button("add", "Pressed ${s.n} times", Msg.Add) }
    fn on(mut s: Counter, _m: Msg, mut _c: ui.Cmds<Msg>) { s.n += 1 }
}

test "a press counts" {
    let page = testing.open(Counter {}, 320.0, 200.0)
    page.click_on(.Button, "Pressed 0 times")
    assert testing.shows(page.scene, "Pressed 1 times")
}
```

It tests any window made on Blood's `ui`. The behaviour of Components, `prim`, comes along with it.

Works in: a program with a `ui` window, on Mac and Linux.

[How to use it](https://marrowkit.com/packages/testing)
