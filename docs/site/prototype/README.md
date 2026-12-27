# The prototype of the documentation site

Two pages, built to judge the design in PLAN.md and to prove its signature moment: the home page and
the Button page. It is a spike, not the site: its data is gathered by one script with a hand-made map
in it, and it has no search, no Markdown pages and no gate. The pictures in `../pictures` are its
last state.

## What is here

| File | What it is |
|---|---|
| `src/specimen.tsx` | The home page's three panes: the desktop app, the source, the web page, and the lines between them |
| `src/desk/desk.ts` | The desktop app as a WebAssembly module with no imports: `give(input)` returns a frame |
| `desk/*.blood.txt` | What was added to a copy of `examples/tasks/app` to build that module (see below) |
| `src/routes/play*.tsx` | The web app in its frame: the screens `marrow view` wrote, and its bridge to the page around it |
| `src/routes/components.button.tsx` | The component page |
| `src/site.css` | The site's own page on the kit's tokens; `--doc-*` are the tokens the kit lacks |
| `gen.mjs` | Gathers `src/gen/data.json` from the repository and from the desktop module |
| `shot.mjs`, `pictures.mjs`, `act.mjs` | Pictures in three browsers, and the test that the two apps follow each other |

## Running it

It uses the repository's own `web/node_modules` and nothing else. From this folder, with `REPO` the
repository's root and `marrow` built by `blood build compiler`:

1. `ln -s "$REPO/web/node_modules" node_modules`
2. The web app's files: `marrow web "$REPO/examples/tasks/core/core.blood" "$REPO/examples/tasks/app/screens.blood" --contract "$REPO/web/contract.marrow" --routes routes.marrow --out src`.
   It needs `wasm-ld` (LLVM's, or the one a Rust toolchain has; `BLOOD_WASM_LD` names it).
3. The desktop module: in a copy of the repository, put `desk/desk.blood.txt`, `frames.blood.txt` and
   `geist_text.blood.txt` into `examples/tasks/app` as `.blood` files, replace its `main.blood` and
   `package.blood` by the two here, and
   `blood build examples/tasks/app --emit cdylib --target wasm32-unknown-unknown --opt z -o src/desk/desk.wasm`.
4. `node gen.mjs "$REPO"`, then `MK_REPO="$REPO" node_modules/.bin/vite build`, then `node serve.mjs`
   (127.0.0.1:4477) and `node act.mjs out chromium light`.

`site.css` and `tsconfig.json` name the repository by a relative path from `docs/site/prototype`.
