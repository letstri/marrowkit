// Writes src/gen/data.ts from the repository's own files and from the desktop app run in Node.
// In the real site this is the build's first step; nothing below is typed by hand into a page.
import fs from "node:fs"
import path from "node:path"
const repo = process.argv[2]
const here = path.dirname(new URL(import.meta.url).pathname)
const read = (p) => fs.readFileSync(path.join(repo, p), "utf8")

// The desktop app, as the browser will run it.
const mod = await WebAssembly.compile(fs.readFileSync(path.join(here, "src/desk/desk.wasm")))
const w = new WebAssembly.Instance(mod, {}).exports
w.__wasm_call_ctors?.()
const enc = new TextEncoder(), dec = new TextDecoder()
function run(fn, h, o) {
  const b = enc.encode(JSON.stringify(o)); const at = w.blood_alloc(b.length, 16) >>> 0
  new Uint8Array(w.memory.buffer).set(b, at)
  const size = w[fn](h, at, b.length) >>> 0; w.blood_free(at, b.length)
  const out = w.blood_alloc(size, 16) >>> 0; w.desk_read(h, out, size)
  const t = dec.decode(new Uint8Array(w.memory.buffer, out, size)); w.blood_free(out, size)
  if (t[0] === "!") throw new Error(t)
  return JSON.parse(t)
}
export const seed = [
  { id: 1, title: "Write the screen once", done: true },
  { id: 2, title: "Run it on the desktop", done: false },
  { id: 3, title: "Open it on the web", done: false },
  { id: 4, title: "Tick me and look across", done: false },
]
function poster(dark, wpx, hpx) {
  const h = w.desk_open()
  run("desk_call", h, { Size: { w: wpx, h: hpx } })
  run("desk_call", h, { Look: { dark } })
  const f = run("desk_call", h, { Msgs: { list: [{ Loaded: { tasks: seed } }] } })
  return { html: f.html, nodes: f.nodes }
}
const h0 = w.desk_open()
const buttons = (dark) => run("desk_show", h0, { dark, w: 420, h: 152 })

// The screen's source, and the lines of it that draw one thing: by role and name, as a test finds it.
const screens = read("examples/tasks/app/screens.blood").split("\n")
const from = screens.findIndex((l) => l.startsWith("/// The list")), to = screens.findIndex((l, i) => i > from && l === "}")
const links = [
  [/title\(mut v, "heading"/, { role: "heading", name: "^Tasks$" }],
  [/text_field\(/, { role: "textbox", name: "" }],
  [/button\(mut v, "go"/, { role: "button", name: "^Add$" }],
  [/button\(mut v, "all"/, { role: "button", name: "^All$" }],
  [/button\(mut v, "open"/, { role: "button", name: "^Open$" }],
  [/button\(mut v, "done"/, { role: "button", name: "^Done$" }],
  [/badge\(/, { role: "text", name: " left$" }],
  [/checkbox\(/, { role: "checkbox", name: "" }],
  [/button_named\(/, { role: "button", name: "^Open ." }],
]
const lines = screens.slice(from, to + 1).map((text, i) => ({ n: from + i + 1, text, link: links.find(([re]) => re.test(text))?.[1] ?? null }))

// The button's page.
const registry = JSON.parse(read("registry.json"))
const item = registry.items.find((i) => i.name === "button")
const contract = read("web/contract.marrow").split("\n")
const at = contract.findIndex((l) => l.startsWith("Button "))
const contractLines = contract.slice(at, contract.findIndex((l, i) => i > at && l === ""))
const gallery = read("web/gallery/src/routes/index.tsx").split("\n")
const g0 = gallery.findIndex((l) => l.includes('<Section title="Buttons">'))
const example = gallery.slice(g0 + 1, g0 + 4).map((l) => l.slice(6))
const kit = read("desktop/kit/button.blood").split("\n")
const sigs = kit.filter((l) => /^pub fn (button|button_named)</.test(l)).map((l) => l.replace(/ \{$/, ""))
const docOf = (name) => { const i = kit.findIndex((l) => l.startsWith("pub fn " + name + "<")); const out = []; for (let j = i - 1; j >= 0 && kit[j].startsWith("///"); j--) out.unshift(kit[j].slice(4)); return out.join(" ") }
const usage = lines.find((l) => /button\(mut v, "go"/.test(l.text))
const tsx = fs.readFileSync(path.join(here, "src/screens/screens.tsx"), "utf8").split("\n")
const u0 = tsx.findIndex((l) => l.includes("<Button disabled={!m.can_add}"))

const data = {
  seed,
  version: read("desktop/all/marrowkit.blood").match(/VERSION: str = "([^"]+)"/)[1],
  source: { file: "examples/tasks/app/screens.blood", total: screens.length - 1, lines },
  poster: { dark: poster(true, 380, 440), light: poster(false, 380, 440) },
  components: registry.items.filter((i) => i.type === "registry:ui").map((i) => ({ name: i.name, title: i.title, description: i.description })),
  button: {
    title: item.title, description: item.description, deps: item.dependencies,
    web: { file: "web/registry/ui/button.tsx", source: read("web/registry/ui/button.tsx") },
    kit: { file: "desktop/kit/button.blood", sigs, docs: [docOf("button"), docOf("button_named")] },
    contract: contractLines,
    example: { file: "web/gallery/src/routes/index.tsx", source: example.join("\n") },
    aria: read("web/tests/gallery.spec.ts-snapshots/buttons.aria.yml"),
    frames: { dark: buttons(true), light: buttons(false) },
    shared: { blood: { n: usage.n, text: usage.text.trim() }, tsx: tsx.slice(u0, u0 + 3).map((l) => l.slice(8)).join("\n") },
  },
}
fs.writeFileSync(path.join(here, "src/gen/data.json"), JSON.stringify(data, null, 1))
console.log("wrote data.json", JSON.stringify(data).length, "bytes;", lines.length, "lines;", lines.filter((l) => l.link).length, "linked")
