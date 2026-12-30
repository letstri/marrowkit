---
title: Colours and themes
line: Every colour, size and font the components use, in dark and light, and how to change one.
section: Foundations
order: 31
---

The look is one value of `Theme`, in `kit/theme.blood`: ten colours, a corner radius and the faces. Every
component takes it as its last argument and draws with nothing else. The file is in your app, and yours to change.

```blood file=kit/theme.blood region=Theme
```

What follows from these (a fill under the pointer, a pressed button, a word that cannot be used) is worked out by
the functions after it. Text sizes, spacing and heights are constants in the same file.

## A look of your own

Write a function that returns a `Theme`, as the everything example does, and give it to `run` as `RunOpts.theme`:

```blood file=examples/everything/looks.blood region=terminal_dark
```

To change it while the app runs, set `turn.theme` in `each`: the next frame is drawn in it. The
[everything example](https://github.com/wannabespace/marrowkit/tree/main/examples/everything) switches between three.

A look with a font of its own registers the file in `RunOpts.fonts` and names its slot in `faces`. Add your theme to
`theme_tests.blood` in the kit: it checks that words read on every background, and that the ring round what has the keyboard is seen.

{{the theme}}
