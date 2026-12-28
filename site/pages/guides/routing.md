---
title: Routing
line: Where an app can be is an enum, each value with an address, and a history of them.
section: Packages
order: 50
---

A window has no address bar, but it has places: a list, one task, a filter. Kept as values they can be gone back to, saved,
opened from a link and tested.

```blood file=examples/tasks/core.blood region=Screen
```

[route](/packages/route) needs an address for each value, and a value for each address:

```blood file=examples/tasks/core.blood line="impl route.Route for Screen" until="// What it holds"
```

`route.History` keeps where the app was. A guard is asked before every move; this one sends a task that
is not there to the list:

```blood file=examples/tasks/app.blood region=go
```

One test holds every address to its value, both ways:

```blood file=examples/tasks/core_tests.blood region="every screen's address names it again, and is a path with no query"
```

## Typed searches and guards

[Package route](/packages/route) has patterns with parameters and a rest, search parameters as ordered
pairs, redirects, and what a malformed address does.
