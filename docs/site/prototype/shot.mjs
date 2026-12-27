import { chromium, firefox, webkit } from "@playwright/test"
import fs from "node:fs"
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true })
const only = process.argv[3]
const browsers = { chromium, webkit, firefox }
const pages = [["home", "/"], ["button", "/components/button/"]]
const logs = []
for (const [bn, b] of Object.entries(browsers)) {
  if (only && !only.split(",").includes(bn)) continue
  const browser = await b.launch()
  for (const scheme of ["dark", "light"]) for (const width of [1440, 375]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 1440 ? 900 : 812 }, colorScheme: scheme, deviceScaleFactor: 2 })
    for (const [name, url] of pages) {
      const page = await ctx.newPage()
      page.on("console", (m) => { if (["error", "warning"].includes(m.type())) logs.push(`${bn} ${name} ${m.type()}: ${m.text()}`) })
      page.on("pageerror", (e) => logs.push(`${bn} ${name} pageerror: ${e.message}`))
      await page.goto("http://127.0.0.1:4477" + url, { waitUntil: "networkidle" })
      await page.waitForTimeout(700)
      await page.screenshot({ path: `${out}/${name}-${bn}-${scheme}-${width}.png`, fullPage: process.env.FULL === "1" })
      await page.close()
    }
    await ctx.close()
  }
  await browser.close()
}
console.log([...new Set(logs)].join("\n") || "no console errors")
