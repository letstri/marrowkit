# MarrowKit CLI

One command starts an app, adds components to it, and builds what people install: signed, notarized, in a disk image.

```sh
marrow new notes
./marrow add table
./marrow build
```

Your app says what it is in one file, `ship.blood`:

```blood
namespace myapp.ship

pub fn main() -> u8 {
    provide { std.sys.Host } { marrow.run(marrow.App { name: "Notes", id: "com.example.notes", icon: "icon.png" }) }
}
```

An app that is there already takes it with `marrow init`, and needs none of the other libraries.

Works in: desktop apps with a `ui` window, for Mac and Linux, and early for Windows.

[How to use it](https://marrowkit.com/marrow) · [Every command and field](../docs/MARROW.md)
