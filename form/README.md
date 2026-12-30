# MarrowKit Form

Shows each error at the right time. You keep the values and say what is wrong; it remembers what was typed, left and sent.

```blood
namespace joining

@derive(Copy, Eq)
pub enum Field { Name }

pub fn main() -> u8 {
    let join = form.Form<Field> {}
    let wrong: Vec<(Field, str)> = [(Field.Name, "A name is needed.")]
    join.edit(.Name)
    let typing = join.error(.Name, wrong)
    join.leave(.Name)
    if typing.is_empty() && !join.error(.Name, wrong).is_empty() { 0 } else { 1 }
}
```

It needs nothing else, and no window.

Works in: any Blood program.

[How to use it](https://marrowkit.com/packages/form)
