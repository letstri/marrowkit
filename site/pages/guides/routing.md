---
title: Routing
line: A route is a value: `route` on the desktop, TanStack Router on the web, one enum between them.
section: Guides
order: 20
---

Where an app can be is an enum in its core. Each platform has a router of its own for it, so an address
means the same screen in a window and in a browser.

```blood file=examples/tasks/core/core.blood region=Screen
```

## On the desktop

[route](/packages/route) needs an address for each value, and a value for each address:

```blood file=examples/tasks/core/core.blood line="impl route.Route for Screen" until="// What it holds"
```

`route.History` keeps where the app was. A guard is asked before every move; this one sends a task that
is not there to the list:

```blood file=examples/tasks/app/shell.blood region=go
```

One test holds every address to its value, both ways:

```blood file=examples/tasks/core/core_tests.blood region="every screen's address names it again, and is a path with no query"
```

## On the web

The app's routes file gives each screen its address in TanStack Router's own words, and `marrow` writes
every `Go` as a link with it:

```text file=examples/tasks/web/routes.marrow
```

So the address bar, back and forward, a middle click and a preload are the Router's. A route file is
yours and may do all a route file can: a loader, a title, a 404.

```tsx file="examples/tasks/web/src/routes/{-$show}.tsx"
```

A screen that is prerendered must differ from another by its path. A static file has no query, so
`/?show=open` and `/` would be one file; that is why the example's filter is `/open`.

## Typed searches and guards

[Package route](/packages/route) has patterns with parameters and a rest, search parameters as ordered
pairs, redirects, and what a malformed address does.
