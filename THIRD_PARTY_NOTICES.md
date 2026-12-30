# Third-party notices

MarrowKit is built on these works of others. It ships no logo or trademark of any other party.

## Blood and its packages

https://github.com/anomalyco/blood, MIT License. The packages here depend on Blood's standard
library and on its packages `ui`, `ui.authority`, `ui.doc`, `ui.tokens` and `html`; their tests on `verify`; the kit on
`motion` and `md`; the examples on `ui.app`. They are fetched by Blood's package manager at the compiler's
release tag and are not copied into this repository. The kit's menus, checkboxes, tooltips and
toasts use the state machines of `ui.kit` as they are.

`install.sh`, which the CI workflow runs, is Blood's own installer, copied unchanged.

## Geist, Geist Mono and Geist Pixel

`fonts/`: Copyright (c) 2023 Vercel, in collaboration with basement.studio. Licensed under the
SIL Open Font License, Version 1.1, whose full text is `fonts/OFL.txt`. The fonts stay under
that licence whatever licence the rest has; an app that copies the kit and its fonts copies
`OFL.txt` with them.

## What a Linux package holds

Nothing of these is in this repository. `marrow` fetches them, each held to its SHA-256, when an app is built for Linux, and they go into
its package: the AppImage runtime (https://github.com/AppImage/type2-runtime, MIT License, with libfuse, LGPL-2.1, squashfuse, BSD, and zstd, BSD, inside) and wgpu-native
(https://github.com/gfx-rs/wgpu-native, MIT or Apache-2.0). An AppImage also carries the system's own libxkbcommon and libxcb-randr, both MIT.

## The ideas

The shapes of the packages were learned from other projects, and no code of theirs is here: Solid (`flow`), TanStack Router (`route`), TanStack Form and Formik (`form`), Testing Library (`probe`), shadcn/ui (the kit as a folder you copy).