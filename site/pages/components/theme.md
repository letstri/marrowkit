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

## Light and dark

There are two, `Theme.light()` and `Theme.dark()`. `run` draws the one the person has their system in, from the first frame, and the other as soon as they change it. When they ask the system for more contrast, borders and quiet words get stronger. You write nothing for it.

To let them choose in your settings, draw [`scheme_of`](/components/scheme). `run` hears it. The choice lasts until the app quits: to keep it, save `turn.scheme` in `each` and give it back as `RunOpts.scheme`. [Here is all of it](https://github.com/wannabespace/marrowkit/blob/main/docs/KIT.md#changing-the-look).

## A look of your own

Begin with one of the two and change what you want: `Theme { accent: …, ..Theme.light() }`. Or write a whole one, as the everything example does. Give `run` one for light and one for dark, `RunOpts.light` and `RunOpts.dark`:

```blood file=examples/everything/looks.blood region=terminal_dark
```

To change them while the app runs, set `turn.light` and `turn.dark` in `each`: the next frame is drawn in them. The
[everything example](https://github.com/wannabespace/marrowkit/tree/main/examples/everything) switches between three.

A look with a font of its own registers the file in `RunOpts.fonts` and names its slot in `faces`. `theme_faults` says what in a theme cannot be read: words on every background they lie on, and the ring round what has the keyboard. Hold yours to it in a test:

```blood file=examples/everything/everything_tests.blood line="for i in 0..LOOKS.len() { for dark"
```

{{the theme}}
