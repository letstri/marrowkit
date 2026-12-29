---
title: Animation
line: What moves in the components, how fast, and what Reduce Motion stops.
section: Foundations
order: 33
---

The kit's look is drawn in whole cells, and its motion follows: a mark changes in a few steps, never by a
fade between two bitmaps; a box that makes room moves on a spring with no bounce. What a person does
often (typing, a hover, a list, the keyboard's moves) does not move at all.

{{frame on-motion}}

Its steps, times and springs, none of which bounces, are in `kit/motion.blood` and under [Reference](/components/motion#reference).

A component that moves does so by itself: a menu the pointer opened rises from its control, a switch's
knob slides, toasts make room for one another, and a tab or a pane glides to where the pointer put it. For
a box of your own, `glides` and `comes` give its style one of these springs. A press or a key never waits for any
of it: where things will be is known at once, and only the picture travels.

A stepped change is a `flow.Beat`: what it answers and when it began. The window draws again only when a
step moves, and not once it has played. [flow](/packages/flow) has it.

## Reduce Motion

What travels does not, what loops holds still, and a short fade stays, since it says where something came
from. The app passes what the system says to `prim.FrameIn`.
