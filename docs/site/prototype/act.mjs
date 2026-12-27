import { chromium, firefox, webkit } from "@playwright/test"
import fs from "node:fs"
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true })
const b = { chromium, firefox, webkit }[process.argv[3] ?? "chromium"]
const scheme = process.argv[4] ?? "light"
const browser = await b.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const logs = []
page.on("console", (m) => { if (m.type() === "error") logs.push(m.text()) }); page.on("pageerror", (e) => logs.push("pageerror " + e.message))
await page.goto("http://127.0.0.1:4477/", { waitUntil: "networkidle" })
await page.waitForSelector(".specimen[data-live]")
const web = page.frameLocator(".web-frame")
const report = {}
// 1. Tick the second task in the desktop app; the web page must follow.
const d = await page.locator(".desk-frame").boundingBox()
const nodes = await page.evaluate(() => [...document.querySelectorAll(".desk-frame .t")].map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent, x: r.x, y: r.y, h: r.height } }))
const row = nodes.find((n) => n.t === "Run it on the desktop")
await page.mouse.move(row.x + 10, row.y + row.h / 2); await page.mouse.down(); await page.mouse.up()
await page.waitForTimeout(200)
report.webFollowsDesk = await web.getByRole("checkbox", { name: "Run it on the desktop" }).isChecked()
report.wire1 = await page.locator(".wire").innerText()
// 2. Type in the web page and add; the desktop must show it.
await web.getByRole("textbox").fill("Ship the docs")
await web.getByRole("button", { name: "Add", exact: true }).click()
await page.waitForTimeout(300)
report.deskFollowsWeb = await page.locator(".desk-frame").innerText().then((t) => t.includes("Ship the docs"))
report.wire2 = await page.locator(".wire").innerText()
// 3. Type in the desktop app.
const field = nodes.find((n) => n.t === "What needs doing?")
await page.mouse.click(field.x + 20, field.y + 8)
await page.keyboard.type("From the desktop")
await page.waitForTimeout(200)
report.webDraft = await web.getByRole("textbox").inputValue()
await page.keyboard.press("Enter"); await page.waitForTimeout(300)
report.webHasIt = await web.getByText("From the desktop").count()
// 4. A filter in the web page is a link; the desktop goes there too.
await web.getByRole("link", { name: "Done" }).click().catch(async () => { await web.getByText("Done", { exact: true }).click() })
await page.waitForTimeout(400)
report.address = await page.locator(".address").innerText()
report.deskDoneOnly = await page.locator(".desk-frame").innerText().then((t) => !t.includes("Open it on the web") && t.includes("Write the screen once"))
await page.screenshot({ path: out + "/after-done.png" })
await web.getByText("All", { exact: true }).click(); await page.waitForTimeout(300)
// 5. A line of the source marks what it draws.
for (const [n, name] of [[12, "field"], [22, "rows"], [10, "title"]]) {
  const li = page.locator(".src li", { has: page.locator(".no", { hasText: new RegExp("^" + n + "$") }) })
  if (await li.count()) { await li.scrollIntoViewIfNeeded(); await li.hover(); await page.waitForTimeout(150); report["marks" + n] = await page.locator(".mark-box").count(); await page.screenshot({ path: out + "/line-" + name + ".png" }) }
}
// 6. Keys in the source.
await page.locator(".src").focus(); await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown")
report.activeAfterKeys = await page.locator(".src li[aria-selected=true] .no").innerText()
report.linked = await page.locator(".src li[data-linked] .no").allInnerTexts()
report.errors = logs
console.log(JSON.stringify(report, null, 1))
await browser.close()
