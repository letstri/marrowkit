# MarrowKit Updater

Your app fetches its next version while it runs, proves who signed it, and is that version the next time it starts.

```blood
namespace myapp

pub fn main() -> u8 {
    provide { std.sys.Host } {
        if updater.asked() { return updater.run() }
        let now = std.sys.Clock.now().to_i64()
        let updates = updater.Updates.open(updater.Settings {}, now)
        // Once in each turn of the window's loop; the words are for the person.
        let said = if updates.tick(now) { updates.state.words() } else { "" }
        updates.close()
        if said.is_empty() { 0 } else { 1 }
    }
}
```

It needs nothing else in your app. The releases it reads are `marrow`'s: `./marrow build` makes them.

Works in: desktop apps released with `marrow`, on Mac and Linux, and early on Windows.

[How to use it](https://marrowkit.com/packages/updater)
