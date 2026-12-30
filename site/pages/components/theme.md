---
title: Colours and sizes
line: Every colour, size, face and movement the components use, in dark and light.
section: Foundations
order: 31
---

The look is one value of `Theme`, in `kit/theme.blood`: ten colours, a corner radius and the faces. Every
component takes it as its last argument and draws with nothing else. The file is in your app, and yours to change.

```blood file=kit/theme.blood region=Theme
```

What follows from these (a fill under the pointer, a pressed button, a word that cannot be used) is worked out by
the functions after it. Text sizes, spacing and heights are constants in the same file.

## Light and dark

There are two, `Theme.light()` and `Theme.dark()`, and `run` draws the one the person has their system in. Following the system, a choice in your settings and a look of your own are three short steps: [Themes](/style/themes).

## A whole look

Write every value, as the everything example does, and give `run` one for light and one for dark, `RunOpts.light` and `RunOpts.dark`:

```blood file=examples/everything/looks.blood region=terminal_dark
```

To change them while the app runs, set `turn.light` and `turn.dark` in `each`: the next frame is drawn in them. The
[everything example](https://github.com/wannabespace/marrowkit/tree/main/examples/everything) switches between three.

A look with a font of its own registers the file in `RunOpts.fonts` and names its slot in `faces`. `theme_faults` says what in a theme cannot be read. Hold every look to it in a test:

```blood file=examples/everything/everything_tests.blood line="for i in 0..LOOKS.len() { for dark"
```

{{the theme}}
