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

It works for any Blood app with a window, with none of the other libraries: `marrow init`.

[How to use it](https://marrowkit.com/marrow) · [Every command and field](../docs/MARROW.md)
