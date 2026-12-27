---
title: The core
line: State, messages, effects and view models: the app with no interface.
section: One source
order: 11
---

The core is a Blood package that names no `ui`. The desktop compiles it into the app; the web gets it as
WebAssembly with its types as TypeScript. Its tests run once, in Blood, and hold on every platform.

## State

Whatever the app must remember. The example keeps its tasks and its draft in signals and one count in
a memo; plain fields do as well.

```blood file=examples/tasks/core/core.blood region=Core
```

Where the app is is not here. The platform's router has it, and says it when it asks for a screen.

## Messages, and the one way anything changes

```blood file=examples/tasks/core/core.blood region=Msg
```

`Go` and `Back` belong to the platform's router. They are messages so that a control can carry them:
the desktop shell hands them to [route](/packages/route), and on the web `Go` is a link and `Back` the
page before.

```blood file=examples/tasks/core/core.blood region=update
```

## Effects

What the core cannot do itself it returns: keep these tasks, say this. Each shell does it by its own
means, a file or the browser's storage, one kind of toast or the other.

```blood file=examples/tasks/core/core.blood region=Effect
```

## View models

A function from the core, and what the address says, to everything one screen shows.

```blood file=examples/tasks/core/core.blood region=Core.list
```

A screen works nothing out, so whatever it needs is a field: whether Add can be pressed, what to say
when there is nothing, whether the tasks have come at all.

## What the web asks of it

`marrow` goes by convention: `Core.new()` makes one, `update` is the one way in, and every public
function of the core that gives something with JSON is a view model. So a type that leaves the core
derives `std.Json`. What cannot leave it is said when `marrow` runs, and what follows is in
[Commands](/compiler/commands).

## Testing it

```blood file=examples/tasks/core/core_tests.blood region="what is typed is added as a task, kept and said"
```
