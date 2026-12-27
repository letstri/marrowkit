# MarrowKit

One kit for building interfaces, on the desktop and on the web; mobile comes later. You describe a
screen once, in Blood; the desktop compiles it as it is, and `marrow` writes the web page from it.

| Folder | What it is | State |
|---|---|---|
| [`desktop/`](desktop/README.md) | Native apps in [Blood](https://github.com/anomalyco/blood): reactive core, router, async data, behaviour primitives, test harness, static pages, and a component kit you copy | works, tested |
| [`web/`](docs/WEB.md) | The same kit as React components on [UI SDK](https://ui-sdk.dev), a shadcn registry, with Tailwind 4 or without it | works, tested in Chromium, WebKit and Firefox |
| [`compiler/`](docs/COMPILER.md) | `marrow`: a core and its screens in Blood, as TypeScript, WebAssembly and React | works, tested |
| [`examples/tasks/`](examples/tasks) | One app from one source, as a window and as a site | works, tested |
| [`site/`](site) | The documentation, written at each build from the files above | works, tested; at https://marrowkit.com |
| `mobile/` | iOS and Android | later |

The documentation is at https://marrowkit.com. To read it from a clone: `pnpm install`, then `pnpm --filter @marrowkit/site dev`.

To start an app of your own on both: `node examples/new.mjs <folder>` makes one from the example.

To work on it: Blood (`desktop/install.sh` installs the pinned version), Node with `pnpm install`, and, for
`marrow web`, which links a core as WebAssembly, `wasm-ld` (LLVM's lld, or any Rust toolchain, has it).
`sh check.sh` is the whole gate.

This is 0.1.0, not yet tagged: there is no release, and nothing is in npm. [MIT](LICENSE).
