# MarrowKit Valid

Says what is wrong with a value from outside, and gives it back typed. In code it is `valid`.

```blood
namespace serving

@derive(Copy, Eq, Show)
pub enum Field { Name, Port }

pub struct Server { name: str, port: u64 }

/// The server that was typed, and all that is wrong with it.
pub fn server(name: str, port: str) -> (Server, Vec<(Field, valid.Why)>) {
    let wrong: Vec<(Field, valid.Why)> = []
    let it = Server {
        name: valid.take(mut wrong, Field.Name, try valid.text(name, most: 20), ""),
        port: valid.take(mut wrong, Field.Port, try valid.whole(port, 1, 65535), 0),
    }
    (it, wrong)
}

test "every reason at once, as a code and in words" {
    let (_, wrong) = server(" ", "70000")
    assert wrong == [(Field.Name, valid.Why.Needed), (Field.Port, valid.Why.High { most: "65535" })]
    assert valid.in_words(wrong) == [(Field.Name, "This is needed."), (Field.Port, "At most 65535.")]
}
```

There is no schema: your struct is the schema. JSON is read by Blood's own `std.json`, and the rules go over what it read.

Works in: any Blood program (a server, a command line, an app).

[A form, a settings file, a command, your own rules and words](https://marrowkit.com/packages/valid)
