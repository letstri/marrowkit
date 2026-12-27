---
title: Shells
line: What each platform writes for itself: a window or a router, storage, effects.
section: One source
order: 13
---

A shell is the code that knows where it runs. In the example it is {{figure desktop.hand.lines}} lines of
Blood for the desktop and {{figure web.hand.lines}} lines for the web.

## The desktop's

It holds the core, a history of screens, the file the tasks are kept in and `prim`'s root:

```blood file=examples/tasks/app/shell.blood region=App
```

Navigation is the shell's. The rest it gives to the core, and does the effects that come back:

```blood file=examples/tasks/app/shell.blood region=App.core_msg
```

It draws the window's frame, and the screen the app is at:

```blood file=examples/tasks/app/shell.blood region=screen
```

## The web's

A route file reads the view model its address names and gives it to the screen `marrow` wrote:

```tsx file="examples/tasks/web/src/routes/tasks.$id.tsx"
```

The effects are in one file beside them: what the browser keeps, and the toasts.

```ts file=examples/tasks/web/src/tasks.ts
```

The page the server sent is painted first; the core comes after it and only then does React take the page
over. When the core does not come, the page stays, readable and with its links working, and says so.

## What goes where

| | Core | Desktop shell | Web shell |
|---|---|---|---|
| What the tasks are | yes | | |
| Where the app is | | `route.History` | the Router |
| Keeping them | says when | a file | `localStorage` |
| A toast | says what | `Root.toast` | `toast()` |
| The theme | | a message of its own | an attribute on `<html>` |
