import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { files, root } from "./files.ts"

// The picture a shared link shows, taken of the built home page's own parts: its title, and the app in
// dark. It needs a browser, so it is a file of the repository, named for what it shows; "pnpm draw"
// takes it again, and the build stops when it shows something else.

const said = createHash("sha256").update(readFileSync(import.meta.filename))
for (const f of ["specimen.json", "pages/index.json", "tokens.css"]) said.update(f === "pages/index.json" ? (JSON.parse(readFileSync(join(root, "site/.gen", f), "utf8")) as { title: string }).title : f === "specimen.json" ? JSON.stringify((JSON.parse(readFileSync(join(root, "site/.gen", f), "utf8")) as { first: unknown }).first) : readFileSync(join(root, "site/.gen", f)))
/** The picture's file, named for what it must show now. */
export const picture = `site/picture.${said.digest("hex").slice(0, 12)}.png`

function card() {
  const find = (all: string) => document.querySelector<HTMLElement>(all)!.cloneNode(true) as HTMLElement
  const all = document.createElement("div"), says = document.createElement("div"), app = find(".window")
  says.append(find(".brand"), find("h1"))
  app.querySelector(".only-light")!.remove()
  all.className = "card"
  all.append(says, app)
  const style = document.createElement("style")
  style.textContent = `
    .card { position: fixed; inset: 0; z-index: 99; display: grid; grid-template-columns: 1fr auto; gap: 48px; align-items: center; padding: 0 64px; background: var(--mk-color-body); }
    .card > div:first-child { display: grid; align-content: space-between; height: 502px; }
    .card .brand { zoom: 1.9; justify-self: start; margin: 0; }
    .card h1 { margin: 0; max-width: none; font-size: 57.9px; line-height: 64px; }
    .card .window { zoom: 1.15; margin: 0; outline: 1px solid var(--mk-color-hairline); }`
  document.head.append(style)
  document.body.append(all)
}

if (process.argv[1] === import.meta.filename) {
  const { chromium } = await import("@playwright/test")
  const port = 41000 + (process.pid % 9000)
  const host = spawn(process.execPath, [fileURLToPath(new URL("../host.ts", import.meta.url))], { stdio: "ignore", env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" } })
  try {
    const b = await chromium.launch()
    const page = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "dark", bypassCSP: true })
    await page.route(/\.js$/, (r) => r.abort())
    for (let i = 0; ; i++) try { await page.goto(`http://127.0.0.1:${port}/`); break } catch (e) { if (i > 40) throw e; await new Promise((r) => setTimeout(r, 100)) }
    await page.evaluate(card)
    await page.evaluate(() => document.fonts.ready)
    for (const f of files("site").filter((f) => /^site\/picture\..*\.png$/.test(f))) rmSync(join(root, f))
    await page.screenshot({ path: join(root, picture) })
    await b.close()
  } finally { host.kill() }
  console.log(`site: ${picture}, ${(readFileSync(join(root, picture)).length / 1000).toFixed(1)} KB`)
} else if (!existsSync(join(root, picture))) throw new Error(`there is no ${picture}: the home page shows something new, so run "pnpm draw" in site/, on a Mac with Blood, and commit it`)
