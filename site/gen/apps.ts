import { cpSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { delimiter, join } from "node:path"
import { files, made, out, read, root, run } from "./files.ts"

// The two apps the home page runs, both built from examples/tasks as it is: the web one under
// /play/tasks/, and the desktop one as WebAssembly. Beside it, the desktop's kit alone, which only the
// build runs, for the frames of the component pages.

const PACKAGES = ["rx", "route", "flow", "edit", "prim", "probe", "snap"].map((p) => "desktop/" + p)
const blood = (dir: string) => files(dir).filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood"))

export async function apps() {
  await Promise.all([
    made("play", ["site/play.config.ts", "pnpm-lock.yaml", "web/contract.marrow", ...files("examples/tasks", "web/registry", "compiler")], play),
    made("desk", ["site/gen/apps.ts", "workspace.blood", "package.lock", ...files("site/desk"), ...PACKAGES.flatMap(blood), ...blood("examples/tasks")], desk),
    made("trace", ["web/contract.marrow", "examples/tasks/web/routes.marrow", "examples/tasks/app/screens.blood", ...blood("compiler")], trace),
  ])
}

async function play() {
  const app = join(root, "examples/tasks/web")
  await run(app, join(root, "site/node_modules/.bin/vite"), ["build", "-c", join(root, "site/play.config.ts")])
  const to = join(out, "public/play/tasks")
  rmSync(to, { recursive: true, force: true })
  cpSync(join(out, "play/client"), to, { recursive: true })
}

async function trace() {
  await run(root, "blood", ["run", "compiler", "--", "view", "examples/tasks/app/screens.blood", "--contract", "web/contract.marrow", "--routes", "examples/tasks/web/routes.marrow", "-o", join(out, "screens.tsx"), "--trace", join(out, "trace.json")])
}

async function desk() {
  const tree = join(out, "desk")
  const app = join(tree, "examples/tasks/app")
  for (const f of [...PACKAGES, "examples/tasks/core", "examples/tasks/app"]) {
    rmSync(join(tree, f), { recursive: true, force: true })
    cpSync(join(root, f), join(tree, f), { recursive: true, filter: (at) => !at.endsWith("_tests.blood") && !at.endsWith("/.blood") })
  }
  const toolchain = /toolchain: "[^"]+"/.exec(read("workspace.blood"))![0]
  writeFileSync(join(tree, "workspace.blood"), `Workspace {\n    members: ${JSON.stringify([...PACKAGES, "examples/tasks/core", "examples/tasks/app"])}\n    ${toolchain}\n}\n`)
  cpSync(join(root, "package.lock"), join(tree, "package.lock"))
  // The kit's check mark lies in its box's corner: `ui` places a stack's children there whatever its align
  // says, and a row's in the middle. To be mended in desktop/kit/check.blood; until then, here.
  const check = join(app, "kit/check.blood")
  writeFileSync(check, readFileSync(check, "utf8").replaceAll('v.stack("box"', 'v.row("box"'))
  // The app as it is but for its window: site/desk's main, and its manifest, stand in for them.
  for (const f of files("site/desk")) if (!f.endsWith("shown.blood")) cpSync(join(root, f), join(app, f.split("/").at(-1)!))
  mkdirSync(join(out, "public"), { recursive: true })
  const build = (to: string) => run(tree, "blood", ["build", "examples/tasks/app", "--emit", "cdylib", "--target", "wasm32-unknown-unknown", "--opt", "z", "-o", to], { BLOOD_WASM_LD: linker() })
  await build(join(out, "public/desk.wasm"))
  cpSync(join(root, "site/desk/shown.blood"), join(app, "shown.blood"))
  const manifest = join(app, "package.blood")
  writeFileSync(manifest, readFileSync(manifest, "utf8").replace('"desk_read"', '"desk_read", "desk_show"'))
  await build(join(out, "shown.wasm"))
}

/** The wasm-ld Blood links with, found where `marrow web` finds it. */
function linker(): string {
  const at = [
    process.env.BLOOD_WASM_LD,
    ...(process.env.PATH ?? "").split(delimiter).map((d) => join(d, "wasm-ld")),
    ...globSync(join(process.env.RUSTUP_HOME ?? join(homedir(), ".rustup"), "toolchains/*/lib/rustlib/*/bin/gcc-ld/wasm-ld")),
    "/opt/homebrew/opt/lld/bin/wasm-ld", "/usr/local/opt/lld/bin/wasm-ld",
  ].find((f) => f && existsSync(f))
  if (!at) throw new Error("the desktop module links with wasm-ld, and there is none here: install LLVM's lld or Rust, or name one in BLOOD_WASM_LD")
  return at
}
