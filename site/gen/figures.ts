import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"
import { files, out, read, root } from "./files.ts"

// Every number a page prints, measured as the site is built.

const lines = (...paths: string[]) => paths.reduce((n, p) => n + read(p).trimEnd().split("\n").length, 0)
const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`
const play = () => join(out, "public/play/tasks")
/** What the example's first page loads, by the names in its HTML. */
const loads = (kind: RegExp) => {
  const html = readFileSync(join(play(), "index.html"), "utf8")
  const names = new Set([...html.matchAll(/\/play\/tasks\/(assets\/[\w.-]+)/g)].map((m) => m[1]).filter((n) => kind.test(n)))
  return kb([...names].reduce((n, f) => n + gzipSync(readFileSync(join(play(), f))).length, 0))
}
const wasm = () => files("site/.gen/public/play/tasks/assets").find((f) => /core.*\.wasm$/.test(f))!
const web = () => files("examples/tasks/web/src").filter((f) => /\.(tsx?|css)$/.test(f) && !/src\/(marrow|screens)\//.test(f))

const all: Record<string, () => string> = {
  version: () => /pub const VERSION: str = "([^"]+)"/.exec(read("desktop/all/marrowkit.blood"))![1],
  blood: () => /toolchain: "([^"]+)"/.exec(read("workspace.blood"))![1],
  packages: () => String(read("workspace.blood").match(/"desktop\/(?!all|examples|kit)\w+"/g)!.length),
  components: () => String(read("registry.json").match(/"registry:ui",\s*"title"/g)!.length),
  "core.lines": () => String(lines("examples/tasks/core/core.blood")),
  "screens.lines": () => String(lines("examples/tasks/app/screens.blood")),
  "shared.lines": () => String(lines("examples/tasks/core/core.blood", "examples/tasks/app/screens.blood")),
  "web.hand.lines": () => String(lines(...web(), "examples/tasks/web/routes.marrow", "examples/tasks/web/vite.config.ts")),
  "desktop.hand.lines": () => String(lines(...["main", "shell", "store", "parts"].map((n) => `examples/tasks/app/${n}.blood`))),
  "compiler.lines": () => String(lines(...files("compiler").filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood") && !f.endsWith("package.blood")))),
  utilities: () => [...read("web/registry/styles/marrowkit.css").matchAll(/^@utility ([\w*-]+)/gm)].map((m) => m[1]).filter((n) => !n.startsWith("mk-")).sort().map((n) => `\`${n}\``).join(", "),
  "plain.css": () => kb(Buffer.byteLength(read("web/registry/styles/marrowkit.plain.css"))),
  "plain.css.gzip": () => kb(gzipSync(read("web/registry/styles/marrowkit.plain.css")).length),
  "tokens.css.gzip": () => kb(gzipSync(read("web/registry/styles/tokens.css")).length),
  "web.html.gzip": () => kb(gzipSync(readFileSync(join(play(), "index.html"))).length),
  "web.css.gzip": () => loads(/\.css$/),
  "web.js.gzip": () => loads(/\.js$/),
  "core.wasm.gzip": () => kb(gzipSync(readFileSync(join(root, wasm()))).length),
  "desk.wasm.gzip": () => kb(gzipSync(readFileSync(join(out, "public/desk.wasm"))).length),
}

export function figure(name: string): string {
  if (!all[name]) throw new Error(`there is no figure ${name}: gen/figures.ts has ${Object.keys(all).join(", ")}`)
  if (/^(web|core|desk)\..*gzip/.test(name) && !existsSync(join(out, "public/desk.wasm"))) throw new Error("the apps are not built yet")
  return all[name]()
}
