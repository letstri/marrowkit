---
title: Colours and themes
line: Dark and light, the tokens, and how to change a colour.
section: Components
order: 31
---

The colours, sizes and marks are declared once: colours, type, spacing and heights in `theme.blood`, marks in
`pixel.blood`. This site takes its colours from them too.

`Theme.dark()` and `Theme.light()` are values of one struct, and every component takes the theme as its last
argument. To change a colour, change it in the app's copy of `theme.blood`: its tests hold each ink against the
papers it stands on, so one that leaves a role unreadable fails there first. [Theme](/components/theme)
lists every field, and [Pixel](/components/pixel) the marks.

## Both at once

An app keeps which theme it is in as a value of its own, so a press changes it and the next frame is in the other. The app on the
[home page](/) has a button for it.
