# form

Shows the right error at the right time. You keep the values and say what is wrong; `form` remembers what was typed, left and sent. It draws nothing.

```blood
namespace joining

@derive(Copy, Eq)
pub enum Field { Name, Email }

pub struct Join { name: str = "", email: str = "", form: form.Form<Field> = form.Form {} }

pub fn wrong(a: Join) -> Vec<(Field, str)> {
    let w: Vec<(Field, str)> = []
    form.say(mut w, Field.Name, if a.name.is_empty() { "A name is needed." } else { "" })
    form.say(mut w, Field.Email, if a.email.contains("@") { "" } else { "An email has an @." })
    w
}
```

Tell it `edit` and `leave`, draw `a.form.error(.Name, wrong(a))`, and send on `a.form.submit(wrong(a))`.

[The whole form, step by step](https://marrowkit.com/packages/form)
