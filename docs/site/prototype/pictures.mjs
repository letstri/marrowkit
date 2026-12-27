import { chromium, firefox, webkit } from "@playwright/test"
import fs from "node:fs"
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true })
const shot = async (b, name, url, { width, scheme, js = true, full = false, act }) => {
  const browser = await b.launch()
  const ctx = await browser.newContext({ viewport: { width, height: width === 1440 ? 900 : 812 }, colorScheme: scheme, deviceScaleFactor: 1, javaScriptEnabled: js })
  const page = await ctx.newPage()
  await page.goto("http://127.0.0.1:4477" + url, { waitUntil: "networkidle" })
  await page.waitForTimeout(600)
  if (act) await act(page)
  await page.screenshot({ path: out + "/" + name + ".png", fullPage: full })
  await browser.close()
}
await shot(chromium, "home-dark-1440-chromium", "/", { width: 1440, scheme: "dark" })
await shot(firefox, "home-light-1440-firefox", "/", { width: 1440, scheme: "light" })
await shot(webkit, "home-light-375-webkit", "/", { width: 375, scheme: "light", full: true })
await shot(webkit, "home-line-12-dark-webkit", "/", { width: 1440, scheme: "dark", act: async (p) => { await p.locator(".src li", { has: p.locator(".no", { hasText: /^12$/ }) }).hover(); await p.waitForTimeout(200) } })
await shot(chromium, "home-full-light-chromium", "/", { width: 1440, scheme: "light", full: true })
await shot(chromium, "home-no-javascript-light", "/", { width: 1440, scheme: "light", js: false })
await shot(firefox, "button-dark-1440-firefox", "/components/button/", { width: 1440, scheme: "dark" })
await shot(chromium, "button-full-light-chromium", "/components/button/", { width: 1440, scheme: "light", full: true })
await shot(webkit, "button-dark-375-webkit", "/components/button/", { width: 375, scheme: "dark" })
console.log(fs.readdirSync(out).map((f) => f + " " + fs.statSync(out + "/" + f).size).join("\n"))
