# Third-party notices

MarrowKit is built on these works of others. It ships no logo or trademark of any other party.

## Blood and its packages

https://github.com/anomalyco/blood, MIT License. The packages here depend on Blood's standard
library and on its packages `ui`, `ui.authority`, `ui.doc`, `ui.tokens` and `html`; their tests on `verify`; the kit on
`motion` and `md`; the examples on `ui.app`. They are fetched by Blood's package manager at the compiler's
release tag and are not copied into this repository. The kit's menus, checkboxes, tooltips and
toasts use the state machines of `ui.kit` as they are.

`install.sh`, which the CI workflow runs, is Blood's own installer, copied unchanged.

## Hugeicons

https://hugeicons.com, the free set (Stroke Rounded), from the npm package `@hugeicons/core-free-icons` 4.5.2. The lines of twenty-two
of its icons are in `kit/icon.blood`, which is copied into an app. Its licence:

MIT License. Copyright (c) 2025 Hugeicons

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR
ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Geist, Geist Mono and Geist Pixel

The site is set in them, from the npm package `geist`: Copyright (c) 2023 Vercel, in collaboration with
basement.studio, under the SIL Open Font License, Version 1.1. No app gets them: the components are drawn in the
system's fonts.

## Skills for an agent that works on this repository

`.agents/skills/` holds instructions that a coding agent reads when it works on the components' look and motion. They are
others' text, kept as it came, each folder with its own `LICENSE`. No package, archive, template or app gets them: they are
no part of `kit/` or of any package here.

- `emil-design-eng`, `improve-animations`, `choreograph`, `gestures`, `ask-sonner`, `animation-vocabulary`, `apple-design`,
  `break-ui`: Copyright (c) 2026 Emil Kowalski, MIT License.
- `impeccable`: https://github.com/pbakaus/impeccable, by Paul Bakaus, Apache License, Version 2.0, with its
  `NOTICE.md` beside it. Only its instructions are here: the program it can download is not, and nothing here fetches it.

## What a Linux package holds

Nothing of these is in this repository. `marrow` fetches them, each held to its SHA-256, when an app is built for Linux, and they go into
its package: the AppImage runtime (https://github.com/AppImage/type2-runtime, MIT License, with libfuse, LGPL-2.1, squashfuse, BSD, and zstd, BSD, inside) and wgpu-native
(https://github.com/gfx-rs/wgpu-native, MIT or Apache-2.0). An AppImage also carries the system's own libxkbcommon and libxcb-randr, both MIT.

## The ideas

The shapes of the packages were learned from other projects, and no code of theirs is here: Solid (`flow`), TanStack Router (`route`), TanStack Form and Formik (`form`), TanStack Hotkeys (`keys`), Testing Library (`probe`), shadcn/ui (the kit as a folder you copy).
