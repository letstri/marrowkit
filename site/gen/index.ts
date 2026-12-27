import { readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { repository, site } from "./address.ts"
import { apps } from "./apps.ts"
import { region } from "./blood.ts"
import { components, type Frames, type Traced } from "./components.ts"
import { coloured, drawn } from "./draw.ts"
import { errors } from "./errors.ts"
import { figure } from "./figures.ts"
import { files, out, put, read, root } from "./files.ts"
import { section, written } from "./markdown.ts"
import { packages } from "./packages.ts"
import { markdown, twin, type Block, type Page } from "./page.ts"
import { registry } from "./registry.ts"
import type { Entry } from "../src/finder.tsx"
import { Desk, type Frame } from "../src/desk.ts"

// Everything the site is made of, written to .gen from the sources of the repository: the pages, what
// each is as Markdown, the lists for search and for agents, and what the home page shows running.

/** The tasks both apps start with on the home page. */
const seed = ["Write the screen once", "Run it on the desktop", "Open it on the web", "Tick me and look across"].map((title, i) => ({ id: i + 1, title, done: i === 0 }))
const SECTIONS = ["Start", "One source", "Guides", "Components", "Packages", "Compiler", "About"]
/** How tall a frame's window is for what stands at the window's own edges. */
const TALL: Record<string, number> = { dialog: 200, toaster: 190, viewer: 240 }

export async function make() {
  await apps()
  await registry()
  const trace = JSON.parse(readFileSync(join(out, "trace.json"), "utf8")) as Traced[]
  const shown = new Desk(await WebAssembly.compile(readFileSync(join(out, "shown.wasm"))))
  const frames: Frames = {}
  for (const [, name] of read("site/desk/shown.blood").matchAll(/^ +"([a-z-]+)" => show_/gm)) {
    const [light, dark] = [false, true].map((d) => shown.show({ name, dark: d, w: 320, h: TALL[name] ?? 700 }))
    frames[name] = { light, dark }
  }

  const made = await components(frames, trace)
  const refused = errors()
  if (refused.wrong.length) throw new Error(refused.wrong.join("\n"))
  const index = (c: (typeof made.list)[number]) => ({ path: "/components/" + c.name, title: c.title, line: c.description })
  const parts: Record<string, () => Block[]> = {
    components: () => [{ index: made.list.filter((c) => c.file).map(index) }],
    "desktop-only": () => [{ index: made.list.filter((c) => !c.file).map(index) }],
    errors: () => refused.blocks,
    // What two screens could not say, by the names COMPILER.md gives them.
    unsaid: () => [{ prose: [...section("docs/COMPILER.md", "view").matchAll(/^\d+\. \*\*(.+?)\*\*/gm)].map((m) => `- ${m[1]}`).join("\n") }],
  }
  const pages: Page[] = [...written(parts), ...made.pages, ...packages()].sort((a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section))
  for (const p of pages) {
    if (p.path !== "/" && !SECTIONS.includes(p.section)) throw new Error(`${p.from}: there is no section ${p.section}`)
    // An anchor is one place of its page.
    const seen = new Map<string, number>()
    for (const b of p.blocks.flatMap((b) => ("columns" in b ? b.columns.flat() : [b]))) if ("h" in b) { const n = seen.get(b.id) ?? 0; seen.set(b.id, n + 1); if (n) b.id += "-" + (n + 1) }
  }

  const kept = new Set<string>()
  const write = (path: string, text: string) => { put(path, text); kept.add(path) }
  for (const p of pages) {
    const { from, blocks, ...head } = p
    write(`pages${p.path === "/" ? "/index" : p.path}.json`, JSON.stringify({ ...head, from, blocks: blocks.map(drawn) }))
    write("public" + twin(p.path), markdown(p))
  }

  const side = SECTIONS.map((s) => ({ section: s, pages: pages.filter((p) => p.section === s && p.path !== "/").map((p) => ({ path: p.path, title: p.title, line: p.line })) }))
  write("site.json", JSON.stringify({
    site, repository, version: figure("version"), blood: figure("blood"), line: pages.find((p) => p.path === "/")!.title,
    about: pages.find((p) => p.path === "/")!.line, side,
  }))

  write("public/search.json", JSON.stringify([...pages.flatMap((p) => sought(p, refused.fixed)), ...new Set(read("web/registry/styles/tokens.css").match(/--mk-[\w-]+(?=:)/g))].map((e) => (typeof e === "string" ? { t: e, s: "Theming", p: "/guides/theming", x: "token" } : e))))

  const home = pages.find((p) => p.path === "/")!
  const say = side.map((s) => `## ${s.section}\n\n${s.pages.map((p) => `- [${p.title}](${site}${twin(p.path)}): ${p.line}`).join("\n")}`)
  write("public/llms.txt", `# MarrowKit\n\n> ${home.line}\n\n- [Home](${site}/index.md): ${home.title}\n\n${say.join("\n\n")}\n`)
  write("public/llms-full.txt", pages.map((p) => `<!-- ${site}${p.path === "/" ? "/" : p.path} -->\n\n${markdown(p)}`).join("\n"))
  write("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${site}${p.path}</loc></url>`).join("\n")}\n</urlset>\n`)
  write("public/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`)
  for (const f of ["vercel.json", "icon.svg"]) write("public/" + f, read("site/" + f))
  write("specimen.json", JSON.stringify(await specimen(trace)))

  // A page that is no more leaves nothing behind.
  for (const f of files("site/.gen/pages")) if (!kept.has(f.slice("site/.gen/".length))) rmSync(join(root, f))
  for (const f of files("site/.gen/public").filter((f) => f.endsWith(".md"))) if (!kept.has(f.slice("site/.gen/".length))) rmSync(join(root, f))
  return pages.map((p) => p.path)
}

/** What the search knows of a page: the page, each heading with every word under it, and the props of a component. */
function sought(p: Page, fixed: Map<string, string[]>): Entry[] {
  const all: Entry[] = [{ t: p.path === "/" ? "MarrowKit" : p.title, s: p.section, p: p.path, x: p.line }]
  const props = new Set<string>()
  let under = all[0]
  for (const b of p.blocks.flatMap((b) => ("columns" in b ? b.columns.flat() : [b]))) {
    if ("h" in b) all.push((under = { t: b.text, s: all[0].t, p: `${p.path}#${b.id}`, x: "", ...(p.path === "/compiler/errors" && fixed.has(b.text) && { w: fixed.get(b.text) }) }))
    else if (!("pair" in b)) under.x += " " + words(b).join(" ")
    if (p.path.startsWith("/components/") && under.p.endsWith("#on-the-web")) {
      if ("code" in b) for (const [, n] of b.code.matchAll(/[{;] (\w+)\??:/g)) props.add(n)
      if ("prose" in b) for (const [, n] of b.prose.matchAll(/`([a-z]\w+)`/g)) props.add(n)
    }
  }
  for (const e of all) e.x = [...new Set(e.x.toLowerCase().split(/[^\p{L}\p{N}_@./-]+/u).map((w) => w.replace(/^[./]+|[./-]+$/g, "")))].filter((w) => w.length > 1).join(" ")
  for (const t of ["className", "children"]) props.delete(t)
  return [...all, ...[...props].map((t) => ({ t, s: p.title, p: p.path + "#on-the-web", x: "prop" }))]
}
const words = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(words) : [])

/** The home page's three panes before anything runs: the screen's source, what each line of it draws, and the desktop app's first frame. */
async function specimen(trace: Traced[]) {
  const file = "examples/tasks/app/screens.blood"
  const screen = region(file, "list_screen")
  const lines = screen.text.split("\n")
  const inks = coloured(screen.text, "blood")
  const desk = new Desk(await WebAssembly.compile(readFileSync(join(out, "public/desk.wasm"))))
  desk.give({ Size: { w: 378, h: 438 } })
  const poster = (dark: boolean): Frame => { desk.give({ Look: { dark } }); return desk.give({ Msgs: { list: [{ Loaded: { tasks: seed } }] } }) }
  return {
    file, seed,
    lines: lines.map((text, i) => {
      const t = trace.find((t) => t.line === screen.line + i)
      return { n: screen.line + i, indent: text.length - text.trimStart().length, html: inks[i].trimStart(), ...(t && { slot: t.component.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase(), name: t.name }) }
    }),
    poster: { light: poster(false).html, dark: poster(true).html },
  }
}

if (process.argv[1] === import.meta.filename) console.log(`site: ${(await make()).length} pages`)
