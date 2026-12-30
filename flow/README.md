# MarrowKit Data

What an app waits for, a value from elsewhere or another program, and the small files it keeps.

```blood
namespace demo

pub fn main() -> u8 {
    let price = flow.Resource<u64> {}
    // Due at first, then a minute after an answer, or ten seconds after none. The times are the app's clock.
    if price.due(1000, 60000, 10000) { price.ask(1000) }
    price.resolve(42, 1200)
    if price.value() == .Some(42) && !price.due(1300, 60000, 10000) { 0 } else { 1 }
}
```

`Jobs` runs programs while the window goes on, and `Kept` writes a file only when it changed.

It needs nothing else, and no window.

Works in: any Blood program.

[How to use it](https://marrowkit.com/packages/flow)
