---
title: Theming
line: Dark and light, the tokens, with Tailwind and without it, and how to change one button.
section: Guides
order: 24
---

The colours, sizes and marks are declared once, in the desktop kit's `theme.blood` and `pixel.blood`.
`marrow tokens` writes them as CSS custom properties, so both platforms have the same names.

## On the web

{{include docs/WEB.md#Themes, motion, contrast}}

## Changing one button

{{include docs/WEB.md#Changing one button}}

## Without Tailwind

The plain stylesheet is {{figure plain.css}}, {{figure plain.css.gzip}} gzipped, for all {{figure components}} components; its tokens are
{{figure tokens.css.gzip}} of that.

{{include docs/WEB.md#Without Tailwind}}

## Beside other styles

{{include docs/WEB.md#Beside other styles}}

## On the desktop

`Theme.dark()` and `Theme.light()` are values of one struct, and every component takes the theme as its last
argument. To change a colour, change it in your copy of `theme.blood`: its tests hold each ink against the
papers it stands on, so one that leaves a role unreadable fails there first. [Theme](/components/theme)
lists every field, and [Pixel](/components/pixel) the marks.
