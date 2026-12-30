---
title: Themes
line: Light and dark, the person's choice between them, and a look of your own.
section: Style
order: 8.5
---

## Follow the system

`run` draws light or dark as the person has their system, from the first frame, and changes when they change it. Where they ask the system for more contrast, borders and quiet words get stronger. You write nothing for this.

## Let people choose

`scheme_of` is a control for your settings: System, Light, Dark. Draw it, and `run` hears it.

```blood file=docs/KIT.md line="fn draw(_a: (), mut v: ui.View<Msg>, t: Theme, r: prim.Root) {" to="}"
```

The choice lasts until the app quits. To keep it, save `turn.scheme` once a turn and give it back as `scheme:` at the next start:

```blood file=docs/KIT.md line="let kept = flow.Kept" to="}, light: day(), dark: night(), scheme: was)"
```

## Make your own

Begin with one of the two and change what you want. Give `run` one for light and one for dark, as `light:` and `dark:` above.

```blood file=docs/KIT.md line="fn day() -> Theme" to="fn night() -> Theme"
```

`theme_faults` says what in a theme cannot be read: words on every background they lie on, and the ring round what has the keyboard. Hold yours to it in a test:

```blood file=docs/KIT.md line="for t in [day(), night()]"
```

Every value of a theme, a whole look written out, a font of its own and a look that changes while the app runs: [Colours and sizes](/components/theme).
