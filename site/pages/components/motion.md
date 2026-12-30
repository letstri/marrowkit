---
title: Animation
line: What moves in the components, how fast, and what Reduce Motion stops.
section: Foundations
order: 33
---

What a person does often (typing, a hover, a list, the keyboard's moves) does not move at all. A box that
makes room moves on a spring with no bounce, and what opens from the pointer fades in from its control. Only a pane
let go past its limit, or folded, goes a little too far and comes back.

The times and springs are in `kit/motion.blood`, and under [Reference](/components/motion#reference).

A component that moves does so by itself: a menu the pointer opened rises from its control, a switch's
knob slides, an accordion opens by its height, toasts slip behind one another, and a tab or a pane glides to where the pointer put it. For
a box of your own, `glides` and `comes` give its style one of these springs, and `goes` moves any number: a
width, an angle. Each turns round where it is when you change your mind. A press or a key never waits for any
of it: where things will be is known at once, and only the picture travels.

## Reduce Motion

What travels does not, what loops holds still, and a short fade stays, since it says where something came
from. The app passes what the system says to `prim.FrameIn`.

{{the motion}}
