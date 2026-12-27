---
title: Components of your own
line: A plain function, written as the kit's are.
section: Guides
order: 25
---

The kit is files an app owns. A component of yours is one more file.

It is a plain function, generic over the message type, taking the theme last. It writes every state it has
itself, so a view that uses it writes no style. The kit's title is a small one:

```blood file=kit/page.blood region=title
```

One that takes a body is `@inline`, and a new one must be too.

## Changing one of the kit's

Edit the file: the copy is the app's. The tests that come with the kit then say what no longer holds.
