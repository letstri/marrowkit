import { spawn } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"
import { chromium, firefox, webkit } from "@playwright/test"
import type { DrawnPage } from "./draw.ts"
import { addressed, itemAt, ref, repository, site } from "./address.ts"
import { files, read, root, there } from "./files.ts"

// What must hold of the built files, before any browser opens them. Every fault is said, then the
// build fails. The last thing the build makes, the picture for shared links, is its own home page's parts.

const dist = join(root, "site/dist/client")
const built = files("site/dist/client").map((f) => f.slice("site/dist/client".length))
const wrong: string[] = []
const must = (ok: unknown, why: string) => { if (!ok) wrong.push(why) }

const pages = files("site/.gen/pages").map((f) => JSON.parse(read(f)) as DrawnPage)
const paths = new Set(pages.map((p) => p.path))
const file = (path: string) => (path === "/" ? "/index" : path) + ".html"
const html = new Map(pages.map((p) => [p.path, existsSync(dist + file(p.path)) ? readFileSync(dist + file(p.path), "utf8") : ""]))

// Every thing has a page, and no page is of a thing that is gone: the generated ones cannot be, so
// this asks the repository itself and not the generator.
const stem = (f: string) => f.split("/").at(-1)!.replace(/\.\w+$/, "")
const registry = JSON.parse(read("registry.json")) as { items: { name: string; type: string; files: { path: string }[] }[] }
const kinds = registry.items.filter((i) => i.type === "registry:ui").map((i) => i.name)
for (const name of kinds) must(paths.has("/components/" + name), `registry.json has ${name}, and it has no page`)
const said = new Set(pages.filter((p) => p.path.startsWith("/components/")).flatMap((p) => p.blocks.flatMap((b) => ("h" in b ? [b.text] : []))))
for (const f of files("desktop/kit").filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood"))) for (const [, name] of read(f).matchAll(/^pub (?:fn|struct|enum|const|trait|type) ([\w.]+)/gm)) must(said.has(name), `${f}: ${name} is on no page`)
for (const f of files("desktop").filter((f) => /^desktop\/(?!all|examples|kit)\w+\/package\.blood$/.test(f))) must(paths.has("/packages/" + f.split("/")[1]), `${f} has no page`)
for (const [, name] of read("compiler/main.blood").matchAll(/^ *"([a-z][a-z-]+)" =>/gm)) must(html.get("/compiler/commands")!.includes("marrow " + name) || /help|version/.test(name), `marrow ${name} is not on the page of its commands`)
for (const f of files("site/keys")) must(paths.has("/components/" + stem(f)), `${f} is of a component that is gone`)
for (const f of files("web/gallery/src/examples")) must(kinds.includes(stem(f)), `${f} is of a component that is gone`)
for (const f of files("site/tests").filter((f) => f.endsWith(".aria.yml"))) must(kinds.includes(stem(stem(f))), `${f} is of a component that is gone`)

// A page's text is in its file, for a reader with no JavaScript, and its twin beside it.
for (const p of pages) {
  const text = html.get(p.path)!
  must(text, `${p.path} was not built`)
  must(!text.includes('<div hidden id="S:'), `${p.path} holds a part that only a script would show`)
  for (const b of p.blocks) if ("html" in b) must(text.includes(b.html), `${p.path} is without its words: ${b.html.slice(0, 80)}`)
  must(built.includes(file(p.path).replace(".html", ".md")), `${p.path} has no Markdown twin`)
}
const [llms, search] = [readFileSync(join(dist, "llms.txt"), "utf8"), JSON.parse(readFileSync(join(dist, "search.json"), "utf8")) as { p: string }[]]
const found = new Set(search.map((s) => s.p))
for (const p of pages) {
  must(llms.includes(`(${site}${p.path === "/" ? "/index" : p.path}.md)`), `llms.txt does not name ${p.path}`)
  for (const b of p.blocks.flatMap((b) => ("columns" in b ? b.columns.flat() : [b]))) if ("h" in b) must(found.has(`${p.path}#${b.id}`), `the search has no ${p.path}#${b.id}`)
}

// Every link leads somewhere: a page and its anchor, a file, or a file of the repository.
const ids = new Map([...html].map(([path, text]) => [path, new Set([...text.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]))
const outside = new Set<string>()
const lead = (from: string, to: string) => {
  const u = new URL(to.replaceAll("&amp;", "&"), site + from)
  if (u.href.startsWith(repository)) { const [, path] = /\/blob\/main\/([^#]+)/.exec(u.pathname) ?? []; must(!path || there(path), `${from}: ${to} is of no file`); return }
  if (u.origin !== site) return void outside.add(u.origin)
  const path = decodeURIComponent(u.pathname)
  if (paths.has(path)) must(!u.hash || ids.get(path)!.has(decodeURIComponent(u.hash.slice(1))), `${from}: ${to} has no such anchor`)
  else must(built.includes(path) || built.includes(path.replace(/\/?$/, "/index.html")) || path === "/picture.png", `${from}: ${to} leads nowhere`)
}
for (const [path, text] of html) for (const m of text.replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/ (?:href|src|content)="((?:\/|#|https?:)[^"]*)"/g)) lead(path, m[1])
for (const p of pages) for (const m of readFileSync(join(dist, file(p.path).replace(".html", ".md")), "utf8").replace(/^(`{3,})[\s\S]*?^\1$/gm, "").replace(/`[^`\n]*`/g, "").matchAll(/\]\(([^)\s]+)\)/g)) lead(p.path, m[1])

// The host's file: www goes to the address the site has, and nothing that moved leads nowhere.
const www = "www." + new URL(site).host
const { redirects } = JSON.parse(read("site/vercel.json")) as { redirects: { source: string; destination: string; has?: { value: string }[] }[] }
must(redirects.some((r) => r.has?.[0].value === www && r.destination === site + "/$1"), `site/vercel.json does not send ${www} to ${site}`)
for (const r of redirects) if (!r.has) { must(paths.has(r.destination), `site/vercel.json: ${r.destination} is no page`); must(!paths.has(r.source), `site/vercel.json: ${r.source} is a page`) }

// The commands a page shows are those that are run elsewhere, and the registry has what they name.
const run = ["docs/WEB.md", "docs/ARCHITECTURE.md", "desktop/kit/README.md", "desktop/README.md"].map((f) => addressed(read(f))).join("\n")
for (const f of files("site/samples")) for (const l of addressed(read(f)).split("\n").filter((l) => l && !l.startsWith("#"))) {
  if (l.includes(itemAt("").slice(0, -5))) must(registry.items.some((i) => l.endsWith(" " + itemAt(i.name))), `${f}: the registry has no item for "${l}"`)
  else must(run.includes(l) || l.startsWith("cp -R ../marrowkit/desktop/"), `${f}: "${l}" is in none of the documents whose commands are run`)
}

// What is written for whoever builds the kit stays with them.
for (const p of pages) must(!/prototype/i.test(readFileSync(join(dist, file(p.path).replace(".html", ".md")), "utf8")), `${p.path} speaks of a prototype, which its reader has never seen`)

// Before a style or a theme shadcn asks whether it may overwrite, and an Enter writes nothing.
for (const i of registry.items) must(!/:(style|theme)$/.test(i.type), `registry.json: ${i.name} is a ${i.type}, which shadcn asks about; registry:item is written without a question`)

// An item names what it needs by a file that is here too, and no page prints a tag nobody has made.
for (const i of registry.items) for (const d of (JSON.parse(readFileSync(join(dist, "r", i.name + ".json"), "utf8")) as { registryDependencies?: string[] }).registryDependencies ?? []) must(built.includes(d.slice(site.length)), `/r/${i.name}.json needs ${d}, which is not here`)
if (!ref.startsWith("tag")) for (const p of pages) must(!/\btag: (&quot;|")v/.test(readFileSync(join(dist, file(p.path).replace(".html", ".md")), "utf8")), `${p.path} prints a tag, and package.json's config.ref says ${ref}`)

// What a page weighs. The figures are printed; the limits are the prototype's and a tenth.
const gz = (f: string) => gzipSync(readFileSync(dist + f)).length
const kb = (n: number) => (n / 1000).toFixed(1) + " KB"
const loads = (path: string) => [...new Set([...html.get(path)!.matchAll(/(?:href|src)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]))]
const LIMITS = { "/": { js: 185_000, css: 18_000, html: 24_000 }, "/components/button": { js: 185_000, css: 18_000, html: 24_000 } }
for (const [path, most] of Object.entries(LIMITS)) {
  const now = { js: 0, css: 0, html: gz(file(path)) }
  for (const f of loads(path)) now[f.endsWith(".js") ? "js" : "css"] += gz(f)
  console.log(`site: ${path} loads ${kb(now.html)} of HTML, ${kb(now.css)} of CSS and ${kb(now.js)} of JavaScript, gzipped`)
  for (const k of ["js", "css", "html"] as const) must(now[k] <= most[k], `${path}: ${kb(now[k])} of ${k} is over its ${kb(most[k])}`)
  must(!/desk\.wasm|search\.json|\/play\/tasks\/assets/.test(html.get(path)!.replace(/<script[\s\S]*?<\/script>/g, "")), `${path} asks at once for what it should wait with`)
}
console.log(`site: once in view the home page adds the desktop app, ${kb(gz("/desk.wasm"))}, and the web app beside it`)
console.log(`site: ${pages.length} pages; links out, not followed: ${[...outside].sort().join(", ")}`)
if (wrong.length) { console.error(wrong.map((w) => "site: " + w).join("\n")); process.exit(1) }

// The picture for a shared link, set from the home page's own parts as they are before it runs: what it
// says, and one line of the source between the two rows it draws.
function card() {
  const task = "Tick me and look across"
  const find = (all: string) => document.querySelector<HTMLElement>(all)!
  /** The row of a frame that holds the task, cut out of it: the frame again, moved under a window. */
  const cut = (frame: HTMLElement, kind: string) => {
    const at = [...frame.querySelectorAll<HTMLElement>("*")].find((e) => !e.children.length && e.textContent!.trim() === task)!.getBoundingClientRect()
    const from = frame.getBoundingClientRect()
    const box = document.createElement("div"), room = document.createElement("div"), said = document.createElement("small")
    room.style.cssText = "position:relative;overflow:hidden;width:240px;height:36px;border:1px solid var(--mk-color-hairline);background:var(--mk-color-body)"
    const again = frame.cloneNode(true) as HTMLElement
    again.style.cssText = `margin:0;position:absolute;width:${from.width}px;height:${from.height}px;left:${from.left - at.left + 34}px;top:${from.top - at.top - at.height / 2 + 17}px`
    room.append(again)
    said.textContent = kind
    box.append(room, said)
    return box
  }
  const line = [...document.querySelectorAll<HTMLElement>(".src code")].find((c) => c.textContent!.startsWith("checkbox("))!.cloneNode(true) as HTMLElement
  line.style.padding = "0"
  const [desk, web] = [cut(find(".desk-frame .only-dark .snap"), "On the desktop"), cut(find(".web-poster"), "On the web")]
  const top = find(".brand").cloneNode(true) as HTMLElement, says = find("h1").cloneNode(true) as HTMLElement
  const row = document.createElement("div"), all = document.createElement("div")
  row.append(line, desk, web)
  all.className = "card"
  all.append(top, says, row)
  const style = document.createElement("style")
  style.textContent = `
    .card { position: fixed; inset: 0; z-index: 99; display: flex; flex-direction: column; justify-content: space-between; padding: 60px 64px; background: var(--mk-color-body); }
    .card .brand { zoom: 1.9; align-self: flex-start; margin: 0; }
    .card h1 { margin: 0; max-width: none; font-size: 76px; line-height: 84px; }
    .card > div { display: grid; grid-template-columns: auto 1fr; gap: 20px 32px; zoom: 1.3; }
    .card > div > div { display: flex; align-items: center; gap: 14px; }
    .card code { grid-column: 1 / -1; font: 13px/20px var(--font-mk-mono); white-space: pre-wrap; padding-inline-start: 2ch !important; text-indent: -2ch; }
    .card small { font: 12px/16px var(--font-mk); color: var(--mk-color-muted); }`
  document.head.append(style)
  document.body.append(all)
}

const browser = [chromium, webkit, firefox].find((b) => existsSync(b.executablePath()))
if (!browser) throw new Error("the picture for shared links needs a browser: pnpm --filter @marrowkit/web exec playwright install chromium")
const port = 41000 + (process.pid % 9000)
const host = spawn(process.execPath, [join(root, "site/host.ts"), String(port)], { stdio: "ignore" })
try {
  const b = await browser.launch()
  const page = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "dark", bypassCSP: true })
  await page.route(/\.js$/, (r) => r.abort())
  for (let i = 0; ; i++) try { await page.goto(`http://127.0.0.1:${port}/`); break } catch (e) { if (i > 40) throw e; await new Promise((r) => setTimeout(r, 100)) }
  await page.evaluate(card)
  await page.screenshot({ path: join(dist, "picture.png") })
  await b.close()
} finally { host.kill() }
