import { rmSync } from "node:fs"
import { join } from "node:path"
import { region } from "./blood.ts"
import { parts as cloud } from "./cloud.ts"
import { components } from "./components.ts"
import { drawn as desk, keys, tokens as colours, type Node } from "./desk.ts"
import { coloured, page } from "./draw.ts"
import { figure } from "./figures.ts"
import { format, tokens } from "./format.ts"
import { templates } from "../../release/templates.ts"
import { base, files, installers, put, read, root, site } from "./files.ts"
import { layers } from "./layers.ts"
import { written } from "./markdown.ts"
import { lists, parts as takes } from "./packages.ts"
import { distinct, h, markdown, twin, type Block, type Page } from "./page.ts"
import type { Entry } from "../src/finder.tsx"

// Everything the site is made of, written to .gen from the sources of the repository: the pages, what
// each is as Markdown, the lists for search and for agents, the colours, and the states of the app on
// the home page.

/** The site's parts, each an item of the bar with a list of its own at the side; a page's head names the group it is in. */
export const SECTIONS = [
  { name: "Start", groups: ["Begin", "Build", "Release", "More on releasing", "Advanced"] },
  { name: "Components", groups: ["Overview", "Foundations", "Components"] },
  { name: "Packages", groups: ["About packages", "For your app", "The system", "For tests and pictures"] },
]
/** A page of a section that the bar names beside the sections. */
const DOORS = [{ name: "Cloud", to: "/cloud" }]
const GROUPS = SECTIONS.flatMap((s) => s.groups)
const sectionOf = (group: string) => SECTIONS.find((s) => s.groups.includes(group))?.name ?? group

export function make() {
  const all = desk()
  const parts = components(all.frames.filter((f) => !f.name.startsWith("on-")), keys)
  const index = (list: Page[]): Block[] => [{ index: list.map(({ path, title, line }) => ({ path, title, line })) }]
  // The path from the beginning, which its first page lists: its pages are known once they are read.
  const path: { path: string; title: string; line: string }[] = []
  const own = written({
    ...takes, ...cloud,
    path: () => [{ index: path }],
    components: () => index(parts.filter((p) => p.section === "Components")),
    foundations: () => index(parts.filter((p) => p.section === "Foundations")),
    layers: () => [{ layers }],
    ...Object.fromEntries(parts.map((p) => ["the " + p.path.split("/").at(-1), () => p.blocks])),
    templates: () => templates.flatMap(({ name, title, line }) => { const { light, dark } = all.templates.find((t) => t.name === name)!; return [h(title), { prose: line + "." }, { code: `marrow new my-app --template ${name}`, lang: "sh" }, { frame: title, light, dark, label: true }] as Block[] }),
    window: () => { const page = (dark: 0 | 1) => all.pages[all.states.find((s) => s.key === `${dark} / / 1`)!.page]; return [{ frame: "window", light: page(0), dark: page(1) }] },
    ...Object.fromEntries(all.path.map((f) => [`frame ${f.name}`, () => [{ frame: f.name, light: f.html, dark: f.html, label: true }]])),
    ...Object.fromEntries(all.frames.map((f) => [`frame ${f.name}`, () => [{ frame: f.name, light: f.light, dark: f.dark }]])),
  })
  for (const p of own.filter((p) => p.step)) path.push({ path: p.path, title: p.title, line: p.line.replace(/^At the end (.)/, (_, c: string) => c.toUpperCase()) })
  // What a person wrote of a component stands in place of its generated page, and says with {{the <name>}} where that goes.
  const both = parts.map((p) => { const w = own.find((o) => o.path === p.path); return w ? { ...p, title: w.title, line: w.line, blocks: w.blocks } : p })
  const pages: Page[] = [...own.filter((o) => !both.some((p) => p.path === o.path)), ...both, ...lists(own)].sort((a, b) => GROUPS.indexOf(a.section) - GROUPS.indexOf(b.section))
  for (const p of pages) {
    p.blocks = p.blocks.map(shaped)
    if (p.path !== "/" && !GROUPS.includes(p.section)) throw new Error(`${p.from}: no section has a group ${p.section}`)
    distinct(p.blocks)
  }

  const kept = new Set<string>()
  const write = (path: string, text: string) => { put(path, text); kept.add(path) }
  for (const p of pages) {
    write(`pages${p.path === "/" ? "/index" : p.path}.json`, JSON.stringify(page(p)))
    write("public" + twin(p.path), markdown(p))
  }

  const home = pages.find((p) => p.path === "/")!
  const side = SECTIONS.map((s) => {
    const groups = s.groups.map((name) => ({ name, pages: pages.filter((p) => p.section === name).map(({ path, title, line, under }) => ({ path, title, line, under })) }))
    return { name: s.name, to: groups[0].pages[0].path, groups }
  })
  write("site.json", JSON.stringify({ site, base, version: figure("version"), blood: figure("blood"), about: `${home.title} ${home.line}`, side, doors: DOORS }))
  write("tokens.css", colours(all.inks) + all.style)
  const found = pages.flatMap(sought)
  for (const [at, names] of Object.entries(also)) {
    const e = found.find((e) => e.p === (at.startsWith("/") ? at : "/components/" + at))
    if (!e) throw new Error(`site/also.json: there is no ${at}`)
    e.a = [...(e.a ?? []), ...names]
  }
  write("public/search.json", JSON.stringify(found))
  const say = side.flatMap((s) => s.groups.map((g, i) => ({ name: !i ? s.name : `${s.name}: ${g.name}`, pages: g.pages }))).map((s) => `## ${s.name}\n\n${s.pages.map((p) => `- [${p.title}](${site}${twin(p.path)}): ${p.line}`).join("\n")}`)
  write("public/llms.txt", `# MarrowKit\n\n> ${home.title} ${home.line}\n\n- [Home](${site}/index.md): ${home.title}\n\n${say.join("\n\n")}\n`)
  write("public/llms-full.txt", pages.map((p) => `<!-- ${site}${p.path} -->\n\n${markdown(p)}`).join("\n"))
  write("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${site}${p.path}</loc></url>`).join("\n")}\n</urlset>\n`)
  write("public/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`)
  write("public/icon.svg", read("site/icon.svg"))
  for (const f of installers) write("public/" + f, read("site/" + f))

  // The home page: the two screens of the example, a line at a time, and the app in every state a press
  // leads to. A control is given the line that draws it; one of a screen that no line does stops the build.
  const sources = { list: listing("list_screen"), one: listing("one_screen") }
  const states = Object.fromEntries(all.states.map(({ key, page, nodes }) => [key, { page, nodes: nodes.map((n) => ({ ...n, line: drawnBy(n, key.split(" ")[1].startsWith("/tasks/") ? sources.one : sources.list) })) }]))
  const first = (dark: 0 | 1) => { const key = `${dark} / / 1`; return { key, html: all.pages[states[key].page], nodes: states[key].nodes } }
  write("public/states.json", JSON.stringify({ pages: all.pages, states }))
  write("specimen.json", JSON.stringify({ file: SCREENS, sources, first: [first(0), first(1)] }))

  // A page that is no more leaves nothing behind.
  for (const f of files("site/.gen/pages", "site/.gen/public")) if (!kept.has(f.slice("site/.gen/".length)) && !f.endsWith("/states.json")) rmSync(join(root, f))
  return pages.map((p) => p.path)
}

/** Blood as it is shown and copied: laid out, on a page and in its Markdown alike. */
function shaped(b: Block): Block {
  if ("code" in b) {
    if (b.lang !== "blood") return b
    const code = format(b.code, b.wide ? 100 : undefined)
    if (!b.fresh) return { ...b, code }
    // The same tokens stand in both, so a line laid out is as new as the line its first token was on.
    const from = tokens(b.code), first = new Map(tokens(code).map((t, i) => [t.line, from[i].line] as const).reverse())
    let at = 1
    return { ...b, code, fresh: code.split("\n").flatMap((l, i) => { at = first.get(i + 1) ?? at; return l.trim() && b.fresh!.includes(at - 1) ? [i] : [] }) }
  }
  if ("items" in b) return { ...b, items: b.items.map((i) => ({ ...i, code: format(i.code) })) }
  if ("columns" in b) return { columns: b.columns.map((c) => c.map(shaped)) }
  return b
}

const SCREENS = "examples/tasks/screens.blood"
/** A line of the file, in as many as it is laid out in. */
type Line = { n: number; text: string; rows: { indent: number; html: string }[] }
function listing(screen: string): Line[] {
  const { text, line } = region(SCREENS, screen)
  const own = text.split("\n"), code = format(text, 100)
  const inks = coloured(code, "blood")
  // The same tokens stand in both, so a line shown is of the line of the file its first token is on.
  const from = tokens(text), first = new Map(tokens(code).map((t, i) => [t.line, from[i].line] as const).reverse())
  const out: Line[] = []
  let at = 1
  for (const [i, l] of code.split("\n").entries()) {
    const was = at
    at = first.get(i + 1) ?? at
    if (!out.length || at !== was) out.push({ n: line + at - 1, text: own[at - 1].trim(), rows: [] })
    out.at(-1)!.rows.push({ indent: l.length - l.trimStart().length, html: inks[i].trimStart() })
  }
  return out
}

/** What the example's screens call for each role a screen reader is told: a date picker is a field and a button, "Choose Due". */
const CALLS: Record<string, RegExp> = { button: /^(button\((?!.*chosen:)|date_picker\()/, switch: /^(checkbox|switch)_of\(/, "radio button": /^button\(.*chosen:/, "text field": /^(text_field|date_picker)\(/ }
/** The number of the line that draws a control: the one call for its role whose words are its name. */
function drawnBy(n: Node, lines: Line[]): number | undefined {
  // The window's own button is above the screen.
  if (n.says === "Msg.Flip") return
  const calls = lines.filter((l) => CALLS[n.role].test(l.text))
  const fits = (l: Line) => [...l.text.matchAll(/"([^"]*)"/g)].some(([, s]) => s &&  new RegExp("^" + s.split(/\$\{[^}]*\}/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".+") + "$").test(n.name.replace(/^Choose /, "")))
  const found = calls.length === 1 ? calls : calls.filter(fits)
  if (found.length !== 1) throw new Error(`${SCREENS}: ${found.length} lines draw the ${n.role} "${n.name}"`)
  return found[0].n
}

/** What else people call a component, a part of one ("menu#tooltip") or a page ("/packages/rx"), for the search: in lower case, a word from a word by a space. */
const also = JSON.parse(read("site/also.json")) as Record<string, string[]>

/** What the search knows of a page: the page, and each heading with every word under it. */
function sought(p: Page): Entry[] {
  const all: Entry[] = [{ t: p.path === "/" ? "MarrowKit" : p.title, s: sectionOf(p.section), p: p.path, x: p.line, ...(p.code && !p.under && { a: [p.code.replaceAll("_", " ")] }) }]
  let under = all[0]
  for (const b of p.blocks.flatMap((b) => ("columns" in b ? b.columns.flat() : [b]))) {
    if ("h" in b) all.push((under = { t: b.text, s: all[0].t, p: `${p.path}#${b.id}`, x: "" }))
    else if ("items" in b) {
      for (const { names, ...rest } of b.items) for (const { id, name } of names) all.push({ t: name, s: p.title, p: `${p.path}#${id}`, x: words(rest).join(" "), ...(p.under && { a: [`${p.code}.${name}`.toLowerCase()] }) })
      for (const { id, name } of b.also) all.push({ t: name, s: p.title, p: `${p.path}#${id}`, x: "" })
    }
    else if (!("frame" in b)) under.x += " " + words(b).join(" ")
  }
  for (const e of all) e.x = [...new Set(e.x.toLowerCase().split(/[^\p{L}\p{N}_@./-]+/u).map((w) => w.replace(/^[./]+|[./-]+$/g, "")))].filter((w) => w.length > 1).join(" ")
  return all
}
const words = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(words) : [])

if (process.argv[1] === import.meta.filename) console.log(`site: ${make().length} pages`)