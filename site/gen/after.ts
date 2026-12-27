import { spawn } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"
import { chromium, firefox, webkit } from "@playwright/test"
import type { DrawnPage } from "./draw.ts"
import { repository, site } from "./address.ts"
import { files, read, root, there } from "./files.ts"

// What must hold of the built files, before any browser opens them. Every fault is said, then the
// build fails. The last thing the build makes, the picture for shared links, is the home page itself.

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
const run = ["docs/WEB.md", "docs/ARCHITECTURE.md", "desktop/kit/README.md", "desktop/README.md"].map(read).join("\n").replaceAll("<registry>", "letstri/marrowkit")
for (const f of files("site/samples")) for (const l of read(f).split("\n").filter((l) => l && !l.startsWith("#"))) {
  const item = /letstri\/marrowkit\/([\w-]+)/.exec(l)?.[1]
  if (item) must(registry.items.some((i) => i.name === item), `${f}: the registry has no ${item}`)
  else must(run.includes(l) || l.startsWith("cp -R ../marrowkit/desktop/"), `${f}: "${l}" is in none of the documents whose commands are run`)
}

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

// The picture for a shared link: the home page as it is before it runs.
const browser = [chromium, webkit, firefox].find((b) => existsSync(b.executablePath()))
if (!browser) throw new Error("the picture for shared links needs a browser: pnpm --filter @marrowkit/web exec playwright install chromium")
const port = 41000 + (process.pid % 9000)
const host = spawn(process.execPath, [join(root, "site/host.ts"), String(port)], { stdio: "ignore" })
try {
  const b = await browser.launch()
  const page = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "dark", javaScriptEnabled: false })
  for (let i = 0; ; i++) try { await page.goto(`http://127.0.0.1:${port}/`); break } catch (e) { if (i > 40) throw e; await new Promise((r) => setTimeout(r, 100)) }
  await page.screenshot({ path: join(dist, "picture.png") })
  await b.close()
} finally { host.kill() }
