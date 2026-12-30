# MarrowKit Hotkeys

One table of what your app does from the keyboard. Its keys work on every layout, show as each system writes them, and the person can change them.

Works in: a program with a `ui` window, on a Mac, on Linux and on Windows.

```blood
namespace mail

pub enum Msg { Search, Inbox, Keys { m: keys.MapMsg } }
pub struct App { keys: keys.Map = keys.Map {}, at: str = "" }

pub fn actions() -> Vec<keys.Action<Msg>> {
    [
        keys.Action { id: "search", title: "Search", keys: [keys.ch('k', cmd: true)], send: .Some(Msg.Search) },
        keys.Action { id: "inbox", title: "Go to Inbox", keys: [keys.ch('g'), keys.ch('i')], send: .Some(Msg.Inbox) },
    ]
}

pub fn draw(a: App, mut v: ui.View<Msg>) {
    keys.bind(mut v, actions(), a.keys, { move m => Msg.Keys { m } })
    v.button("search", "Search ${a.keys.hint(actions(), "search")}", Msg.Search)
}

pub fn update(mut a: App, move msg: Msg, mut c: ui.Cmds<Msg>) {
    match move msg {
        Msg.Search => a.at = "search"
        Msg.Inbox => a.at = "inbox"
        Msg.Keys { m } => { let _ = a.keys.on(move m, actions(), mut c, { move m => Msg.Keys { m } }) }
    }
}
```

Command-K is one key on a Ukrainian, a Greek and an AZERTY keyboard, and the button says "Search ⌘K" on a Mac and "Search Ctrl+K" on Linux and Windows. For
one key alone, with no table: `keys.on(mut v, keys.ch('k', cmd: true), Msg.Search)`.

[A sequence, changing a shortcut, keeping it, a window loop of your own](https://marrowkit.com/packages/keys)

Part of [MarrowKit](https://marrowkit.com): everything around your Blood app, from the first line to the first release.
