# MarrowKit Native

What the Mac or the Linux around your app has for it: menus, notifications, secrets, files, links, windows kept where they were.

```blood
namespace myapp

// A sound the app brings and the folder it writes in, from its source and as an application.
pub fn main() -> u8 {
    provide { std.sys.Host } {
        let sound = "${native.resources()}sounds/done.wav"
        let notes = if native.bundled() { native.support("com.example.notes") } else { ".notes" }
        if sound.ends_with("done.wav") && !notes.is_empty() { 0 } else { 1 }
    }
}
```

It needs nothing else, and what you do not call is not loaded.

Works in: a program on Mac or Linux, and early on Windows.

[How to use it](https://marrowkit.com/system)
