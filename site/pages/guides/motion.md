---
title: Motion
line: Bitmaps change in steps, boxes move on a spring, and Reduce Motion keeps what helps.
section: Components
order: 33
---

The kit's look is drawn in whole cells, and its motion follows: a mark changes in a few steps, never by a
fade between two bitmaps; a box that makes room moves on a spring with no bounce. What a person does
often (typing, a hover, a list, the keyboard's moves) does not move at all.

{{frame on-motion}}

The times are constants in the kit's `motion.blood`, a [page of their own](/components/motion):

```blood file=kit/motion.blood line="pub const STEP" to="pub const ROLL_STEPS"
```

A box that travels or grows does it on one of the kit's springs, none of which bounces:

```blood file=kit/motion.blood line="pub const TICK" to="pub const ROOM:"
```

A component that moves does so by itself: a menu the pointer opened rises from its control, a switch's
knob slides, toasts make room for one another, and a tab or a pane glides to where the pointer put it. For
a box of your own, `glides` and `comes` give its style one of these springs. A press or a key never waits for any
of it: where things will be is known at once, and only the picture travels.

A stepped change is a `flow.Beat`: what it answers and when it began. The window draws again only when a
step moves, and not once it has played. [flow](/packages/flow) has it.

## Reduce Motion

What travels does not, what loops holds still, and a short fade stays, since it says where something came
from. The app passes what the system says to `prim.FrameIn`.
