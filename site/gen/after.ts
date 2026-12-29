import { copyFileSync, existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"
import { HEADERS, MOVED } from "../host.ts"
import type { DrawnPage } from "./draw.ts"
import { base, files, installers, read, root, site, sources } from "./files.ts"
import { anchors } from "./page.ts"
import { picture } from "./picture.ts"

// What must hold of the built files, before any browser opens them. Every fault is said, then the build fails.

const dist = join(root, "site/dist/client")
copyFileSync(join(root, picture), join(dist, "picture.png"))
const built = new Set(files("site/dist/client").map((f) => f.slice("site/dist/client".length)))
const wrong: string[] = []
const must = (ok: unknown, why: string) => { if (!ok) wrong.push(why) }

const pages = files("site/.gen/pages").map((f) => JSON.parse(read(f)) as DrawnPage)
const paths = new Set(pages.map((p) => p.path))
const file = (path: string) => (path === "/" ? "/index" : path) + ".html"
const text = (f: string) => (existsSync(dist + f) ? readFileSync(dist + f, "utf8") : "")
const html = new Map(pages.map((p) => [p.path, text(file(p.path))]))
const twin = new Map(pages.map((p) => [p.path, text(file(p.path).replace(".html", ".md"))]))

// Every thing has a page: this asks the repository itself and not the generator.
const said = new Set(pages.filter((p) => p.path.startsWith("/components/")).flatMap((p) => p.blocks.flatMap((b) => ("h" in b ? [b.text] : "items" in b ? [...b.items.flatMap((i) => i.names), ...b.also].map((n) => n.name) : []))))
for (const f of sources("kit")) for (const [, name] of read(f).matchAll(/^pub (?:fn|struct|enum|const|trait|type) ([\w.]+)/gm)) must(said.has(name), `${f}: ${name} is on no page`)
for (const [, name] of read("workspace.blood").matchAll(/"(\w+)"/g)) must(name === "all" || name === "seal" || paths.has(name === "marrow" ? "/marrow" : "/packages/" + name), `${name} has no page`)

// A package goes by the name code calls it. Every other page is for a person who knows no name of ours: words with a capital.
const names = new Set([...[...read("workspace.blood").matchAll(/"(\w+)"/g)].map((m) => m[1]), ...[...read("marrow/README.md").matchAll(/\.\/marrow (\w+)/g)].map((m) => m[1])])
for (const { path, title } of pages) if (path.startsWith("/packages/")) must(title === path.split("/")[2] + (path.endsWith("/all") ? " reference" : ""), `${path}: "${title}" is not its package's name`)
else must(/^\p{Lu}/u.test(title) && !/[`_.]/.test(title.replace(/\.$/, "")) && !names.has(title.toLowerCase()), `${path}: "${title}" is a name of code, or begins with no capital`)

// A page is in one section and one group, the bar marks that section on it and the list beside it is that section's alone.
const place = new Map<string, string>()
const { side, doors } = JSON.parse(read("site/.gen/site.json")) as { doors: { name: string; to: string }[]; side: { name: string; to: string; groups: { pages: { path: string; under?: true }[] }[] }[] }
must(side.length + doors.length <= 5, `${side.length + doors.length} names in the bar`)
for (const s of side) for (const p of s.groups.flatMap((g) => g.pages)) { must(!place.has(p.path), `${p.path} is in two sections`); place.set(p.path, s.name) }
for (const { path } of pages) {
  const nav = (name: string) => [...(new RegExp(`<nav[^>]*aria-label="${name}"[^>]*>(.*?)</nav>`, "s").exec(html.get(path)!)?.[1] ?? "").matchAll(/<a ([^>]*)>([^<]*)/g)].map((m) => ({ to: /href="([^"]*)"/.exec(m[1])![1].slice(base.length), on: m[1].includes("aria-current="), name: m[2] }))
  const section = side.find((s) => s.name === place.get(path))
  must(section || path === "/", `${path} is in no section`)
  must(nav("Site").filter((a) => a.on).map((a) => a.name).join() === (doors.find((d) => d.to === path)?.name ?? section?.name ?? ""), `${path}: the bar does not mark where it is`)
  if (section) must(nav("Pages").map((a) => a.to).join() === section.groups.flatMap((g) => g.pages.filter((p) => !p.under).map((p) => p.path)).join(), `${path}: the list beside it is not that of ${section.name}`)
  if (section) must(nav("Pages").filter((a) => a.on).length === 1, `${path}: the list beside it does not mark it`)
}

// A command a page shows is one that marrow has.
const verbs = new Set([...read("marrow/launcher.blood").matchAll(/Command \{ name: "([\w-]+)/g), ...read("marrow/outside.blood").matchAll(/^ {8}"(\w+)" =>/gm)].map((m) => m[1]))
for (const f of files("site/pages")) for (const [, word] of read(f).matchAll(/^(?:[\w./]*\/)?marrow (\w+)/gm)) must(verbs.has(word), `${f}: marrow has no command ${word}`)

// A page's text is in its file, for a reader with no JavaScript, and its twin beside it.
for (const p of pages) {
  must(html.get(p.path), `${p.path} was not built`)
  must(!html.get(p.path)!.includes('<div hidden id="S:'), `${p.path} holds a part that only a script would show`)
  for (const b of p.blocks) if ("html" in b) must(html.get(p.path)!.includes(b.html), `${p.path} is without its words: ${b.html.slice(0, 80)}`)
  must(twin.get(p.path), `${p.path} has no Markdown twin`)
}
const llms = text("/llms.txt"), found = new Set((JSON.parse(text("/search.json")) as { p: string }[]).map((s) => s.p))
for (const p of pages) {
  must(llms.includes(`(${site}${p.path === "/" ? "/index" : p.path}.md)`), `llms.txt does not name ${p.path}`)
  for (const b of p.blocks.flatMap((b) => ("columns" in b ? b.columns.flat() : [b]))) for (const { id } of anchors(b)) must(found.has(`${p.path}#${id}`), `the search has no ${p.path}#${id}`)
}

// Every link leads somewhere: a page and its anchor, or a file.
const ids = new Map([...html].map(([path, t]) => [path, new Set([...t.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]))
const outside = new Set<string>()
const lead = (from: string, to: string) => {
  const u = new URL(to.replaceAll("&amp;", "&"), site + from)
  if (u.origin !== new URL(site).origin) return void outside.add(u.origin)
  must(u.pathname === base || u.pathname.startsWith(base + "/"), `${from}: ${to} is not under ${base}`)
  const path = decodeURIComponent(u.pathname.slice(base.length)) || "/"
  if (paths.has(path)) must(!u.hash || ids.get(path)!.has(decodeURIComponent(u.hash.slice(1))), `${from}: ${to} has no such anchor`)
  else must(built.has(path), `${from}: ${to} leads nowhere`)
}
for (const [path, t] of html) for (const m of t.replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/ (?:href|src|content)="((?:\/|#|https?:)[^"]*)"/g)) lead(path, m[1])
for (const [path, t] of twin) for (const m of t.replace(/^(`{3,})[\s\S]*?^\1$/gm, "").replace(/`[^`\n]*`/g, "").matchAll(/\]\(([^)\s]+)\)/g)) lead(path, m[1])
// The host in production is told the same by site/vercel.json.
const told = JSON.parse(read("site/vercel.json")) as { redirects: { source: string; destination: string }[]; headers: { headers: { key: string; value: string }[] }[] }
must(JSON.stringify(told.redirects.map((r) => [r.source, r.destination])) === JSON.stringify(Object.entries(MOVED)), "vercel.json: its redirects are not host.ts's")
must(JSON.stringify(told.headers[0].headers.map((h) => [h.key, h.value])) === JSON.stringify(Object.entries(HEADERS)), "vercel.json: its headers are not host.ts's")
for (const [from, to] of Object.entries(MOVED)) { must(from.endsWith(".md") ? built.has(to) : paths.has(to.split("#")[0]) && (!to.includes("#") || ids.get(to.split("#")[0])!.has(to.split("#")[1])), `host.ts: ${to} is no page`); must(!paths.has(from), `host.ts: ${from} is a page`) }

// No page gives a command that would fetch nothing.
if (!installers.length) for (const [path, t] of [...html, ...twin]) must(!/\/install\.(sh|ps1)\b/.test(t), `${path} names an installer that is not there`)

// A colour no theme has would be none at all.
const styles = [...built].filter((f) => f.endsWith(".css")).map(text).join("\n")
for (const [, name] of styles.matchAll(/var\((--[\w-]+)\)/g)) must(new RegExp(`${name}\\s*:`).test(styles), `site.css: nothing sets ${name}`)

// What a page weighs. The figures are printed, and the limits are what they were with a tenth more.
const gz = (f: string) => gzipSync(readFileSync(dist + f)).length
const kb = (n: number) => (n / 1000).toFixed(1) + " KB"
const LIMITS = { js: 165_000, css: 12_000, html: 20_000 }
for (const path of ["/", "/components/button"]) {
  const now = { js: 0, css: 0, html: gz(file(path)) }
  for (const f of new Set([...html.get(path)!.matchAll(/(?:href|src)="([^"]*\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1].slice(base.length)))) now[f.endsWith(".js") ? "js" : "css"] += gz(f)
  console.log(`site: ${path} loads ${kb(now.html)} of HTML, ${kb(now.css)} of CSS and ${kb(now.js)} of JavaScript, gzipped`)
  for (const k of ["js", "css", "html"] as const) must(now[k] <= LIMITS[k], `${path}: ${kb(now[k])} of ${k} is over its ${kb(LIMITS[k])}`)
}
console.log(`site: the first touch of the app on the home page adds its other states, ${kb(gz("/states.json"))}`)
console.log(`site: ${pages.length} pages; links out, not followed: ${[...outside].sort().join(", ")}`)
if (wrong.length) { console.error([...new Set(wrong)].map((w) => "site: " + w).join("\n")); process.exit(1) }
