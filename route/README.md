# MarrowKit Router

Your screens are an enum of your own. Each has an address, so it can be gone back to, kept, and opened from a link.

```blood
namespace notes

@derive(Copy, Eq, Show) pub enum Screen { All, Note { id: u64 } }

impl route.Route for Screen {
    fn path(s: Screen) -> str { if s is .Note { id } { "/notes/$id" } else { "/" } }
    fn parse(at: route.Location) -> Option<Screen> {
        if at.path == "/" { return .Some(Screen.All) }
        .Some(Screen.Note { id: route.Pattern.new("/notes/:id")?.matches(at.path)?.u64("id")? })
    }
}

test "a note is opened and left" {
    let screens = route.History.new(Screen.All)
    assert screens.open("/notes/7") && screens.now() == Screen.Note { id: 7 }
    assert screens.back() && screens.now() == Screen.All
}
```

It needs nothing else, not even a window: a server or a terminal program can use it.

[How to use it](https://marrowkit.com/packages/route)
