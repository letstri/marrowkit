# native

What a Blood app needs of the Mac it runs on when it is an application: where its own files are and where it may write.
Depends on nothing but `std`.

A program run from its source finds its fonts in the folder it was started in. In a bundle it was started in `/`, its files are
in `Contents/Resources`, and writing there would break its signature. A path that begins with `resources()` is right both ways:

```blood
namespace myapp

// Where this app's fonts are and where it keeps its notes, run bare or from its bundle.
pub fn main() -> u8 {
    provide { std.sys.Host } {
        let font = "${native.resources()}fonts/Geist-Regular.ttf"
        let notes = if native.bundled() { native.support("com.example.notes") } else { ".notes" }
        if !native.bundled() && font == "fonts/Geist-Regular.ttf" && notes == ".notes" { 0 } else { 1 }
    }
}
```

- `resources()` ends in `/`, or is empty when the program is in no bundle.
- `support(id)` is `Library/Application Support/<id>` in the person's home folder. It names the folder and does not make it:
  `std.sys.Fs.make_dir_all` does. With no home folder it is empty.
- `resources_of(path)` is the same rule for any program's path, for a test.

## Limits

It knows a bundle by its shape, a program in `Contents/MacOS`, and reads nothing of it. A helper beside the program finds the
same `Resources`. Panels, the Keychain and what the app was opened with are not here yet.
