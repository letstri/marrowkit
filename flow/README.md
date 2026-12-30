# MarrowKit Data

The small files an app keeps, written only when what they hold changed.

```blood
namespace demo

pub fn main() -> u8 {
    provide { std.sys.Host } {
        let kept = flow.Kept { dir: "/tmp/marrowkit-demo" }
        let _ = kept.save("name", "Ada")
        // The file holds it already: nothing is written.
        let again = kept.save("name", "Ada")
        if !again && kept.read("name") == "Ada" { 0 } else { 1 }
    }
}
```

What has to be waited for is [Async](../async).

It needs nothing else, and no window.

Works in: any Blood program.

[How to use it](https://marrowkit.com/packages/flow)
