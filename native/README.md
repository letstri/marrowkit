# native

What a Blood app needs of the Mac or the Linux it runs on when it is an application: where its own files are and where it may write.
Depends on nothing but `std`.

A program run from its source finds its fonts in the folder it was started in. In a Mac's bundle its files are in
`Contents/Resources`, in a Linux package beside it in `resources`, and it may write in neither. A path that begins with
`resources()` is right every way:

```blood
namespace myapp

// Where this app's fonts are and where it keeps its notes, run bare or from its bundle.
pub fn main() -> u8 {
    provide { std.sys.Host } {
        let font = "${native.resources()}fonts/Geist-Regular.ttf"
        let notes = if native.bundled() { native.support("com.example.notes") } else { ".notes" }
        if !native.bundled() && font == "fonts/Geist-Regular.ttf" && notes == ".notes" { 0 } else { 1 } // the exit code: 0 is no error
    }
}
```

- `resources()` ends in `/`, or is empty when the program is in no application.
- `support(id)` is `Library/Application Support/<id>` in the person's home folder on a Mac, and `<id>` in `XDG_DATA_HOME` or
  `~/.local/share` on Linux. It names the folder and does not make it: `std.sys.Fs.make_dir_all` does. With no home folder,
  and on any other system, it is empty.
- `resources_of(path)` and `support_of(system, …)` are the same rules for any path and any system, for a test.

## Limits

It knows an application by its shape, as `marrow` packs it: a program in `Contents/MacOS`, or in a folder of its own name in
`lib`. It reads nothing of it. A helper beside the program finds the
same `Resources`. Panels, the Keychain and what the app was opened with are not here yet.