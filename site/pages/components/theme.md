---
title: Colours and themes
line: Every colour, size and font the components use, in dark and light, and how to change one.
section: Foundations
order: 31
---

Colours, type, spacing and heights are declared once, in `kit/theme.blood`. This site takes its colours from there too.

`Theme.dark()` and `Theme.light()` are values of one struct, and every component takes the theme as its last
argument. To change a colour, change it in your app's copy of the file. Its tests check that words still read on
every background, so a colour that is too faint fails there first.

## Both at once

An app keeps which theme it is in as a value of its own, so a press changes it and the next frame is in the other. The app on the
[home page](/) has a button for it.

{{the theme}}
