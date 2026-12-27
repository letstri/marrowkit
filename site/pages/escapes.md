---
title: When a screen cannot be shared
line: A platform screen, a platform component, and what is never guessed.
section: One source
order: 14
---

Some screens should not be shared: a chart on a canvas, an editor, anything dragged.

{{include docs/ARCHITECTURE.md#Escapes}}

## Which to choose

| It needs | Do this |
|---|---|
| A value worked out | a field of the view model |
| A component the web kit has not | its own line in the app's routes file, naming your component |
| Layout or input no component has | the screen twice, over the same view model |
