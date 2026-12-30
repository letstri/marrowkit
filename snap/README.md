# snap

Draws a window to a file, with no window open. The pictures of MarrowKit's site are made with it; it is a tool of this repository and may
change without a word.

```blood
test "the README's picture" {
    let scene = still(0u64, 320.0, 200.0, mono_text(), { (n: u64, mut v: ui.View<u64>) -> () => v.label("Count $n") })
    assert page(scene, Options { title: "Counter", font: MONO }).as_str().contains("Count 0")
}
```

[What it draws and what it cannot](../docs/SNAP.md)
