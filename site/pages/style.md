---
title: Make it yours
line: The components are files in your app. Change the theme and all of them follow; change one file and that component is yours.
section: Style
order: 8
---

No look comes with MarrowKit that you have to keep. Three places hold all of it, and each is a file in your app's `kit/` folder.

| To change | Edit |
|---|---|
| colours, the corner, the faces, spacing, heights | `kit/theme.blood` |
| how one component looks | its own file: `kit/button.blood` |
| how things move, and how fast | `kit/motion.blood` |

## The theme

The whole look is one value: ten colours, a corner and the faces. Every component takes it and draws with nothing else.

```blood file=kit/theme.blood region=Theme
```

Change a few values and the whole app follows. This is the look of a terminal, with no component touched: one face, square corners, amber on green.

```blood file=examples/everything/looks.blood region=terminal_dark
```

[The everything example](https://github.com/wannabespace/marrowkit/tree/main/examples/everything) shows the same screen in three looks. Every value and what it is for: [Colours and sizes](/components/theme). Light and dark, and a choice between them in your settings: [Themes](/style/themes).

## One component

A component's file is yours. A button's corner is this line of `kit/button.blood`: write `0.0` and every button is square, whatever the theme says.

```blood file=kit/button.blood line="radius: if m.h == H_XS"
```

`marrow add` never writes over a file you changed without asking.

## A kind of your own

A button's kinds are an enum in that file. Add a value, `Success`, and Blood names each `match` that needs a line for it: its ground, its words, and each of them under the pointer and pressed.

```blood file=kit/button.blood region=ButtonKind
```

A view writes no hover or press style of its own. A look that is missing is a new kind here, with all its states.

## A component all your own

Draw it as you like and give it the behaviour of the others: one Tab stop, arrows inside, a name for a screen reader. These three sizes are plain buttons made one group:

```blood file=examples/small/sizes.blood region=sizes
```

All the behaviour there is to take: [Behaviour](/packages/prim).

## Motion

What moves, and how long, is `kit/motion.blood`. Where the person asked the system for less motion, nothing moves: that needs no line of yours.
