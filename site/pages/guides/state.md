---
title: State
line: An app's state is a plain struct. What is worked out from it is a plain field, set where the data changes.
section: Advanced
order: 22
---

What only a component cares about, a choice, a typed text, an open panel, is no field of yours: the component keeps it, `r.value` reads it. Take it into `App` when something else depends on it.

There is no store and there are no signals. `App` is a struct, `update` changes it, and `draw` reads it again after every message.

Most of what is worked out needs no place at all: Notes sorts its list at every drawing, and nobody can tell.

When working something out each time is slow, keep it in a field, and set it in the one function that changes what it depends on:

```blood typed=step name=app.blood
pub struct App {
    tasks: Vec<Task> = [],
    /// How many are not done. Set by `keep`, read by `draw`.
    left: u64 = 0,
}

/// The one way the tasks change.
fn App.keep(mut a: App, move tasks: Vec<Task>) {
    a.left = tasks.count(|t| !t.done)
    a.tasks = move tasks
}
```

`update` calls `keep`, and `draw` reads `a.left`. [The tasks example](https://github.com/wannabespace/marrowkit/tree/main/examples/tasks) is written this way.

What comes from outside the program, and has to be waited for, is in a [cache of `async`](/packages/async), a field of `App` too.
