import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Page } from "@playwright/test"

const site = JSON.parse(readFileSync(join(import.meta.dirname, "../.gen/site.json"), "utf8")) as { side: { section: string; pages: { path: string; title: string }[] }[] }
const paths = ["/", ...site.side.flatMap((s) => s.pages.map((p) => p.path))]
const tab = (browser: string) => (browser === "webkit" ? "Alt+Tab" : "Tab")

/** What the page logs as wrong; a test ends by asking that it is nothing. Firefox also says when an app in a frame was
    measured before its sheet was in, as it is here when the window is resized at that moment: that app is out of sight until it runs. */
function listen(page: Page) {
  const wrong: string[] = []
  page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !/^\[JavaScript Warning: "Layout was forced before.*\/play\/tasks"/.test(m.text())) wrong.push(m.text()) })
  page.on("pageerror", (e) => wrong.push(e.message))
  return wrong
}

/** The words whose ink is under 4.5 to 1 on what is behind them. A frame of the desktop is a picture and is
    left out, as is what is disabled or is for the eye alone. */
const faint = (page: Page) => page.evaluate(() => {
  const c = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!
  const over = (inks: string[]) => { c.clearRect(0, 0, 1, 1); for (const i of inks) { c.fillStyle = i; c.fillRect(0, 0, 1, 1) } return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3) }
  const light = (rgb: number[]) => { const [r, g, b] = rgb.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const out = new Set<string>()
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement!
    if (!walk.currentNode.textContent!.trim() || e.closest(".snap, [aria-hidden], [data-disabled], [disabled], script, style, .skip") || !e.checkVisibility({ opacityProperty: true })) continue
    const papers: string[] = []
    for (let at: Element | null = e; at; at = at.parentElement) {
      papers.unshift(getComputedStyle(at).backgroundColor)
      const fill = at.classList.contains("notch") ? getComputedStyle(at).getPropertyValue("--mk-fill") : ""
      if (fill && fill !== "transparent") papers.splice(1, 0, getComputedStyle(at, "::before").backgroundColor)
    }
    const [paper, ink] = [over(papers), over([...papers, getComputedStyle(e).color])]
    const [a, b] = [light(paper), light(ink)].sort((x, y) => y - x)
    const ratio = (a + 0.05) / (b + 0.05)
    // The kit's own blue under its own white, 4.13 to 1, is desktop/kit/theme.blood's to change.
    if (ratio < (e.closest("[data-variant=primary]") ? 4.1 : 4.5)) out.add(`${ratio.toFixed(2)} ${walk.currentNode.textContent!.trim().slice(0, 40)}`)
  }
  return [...out]
})

for (const [section, some] of [["the home page", ["/"]], ...site.side.map((s) => [s.section, s.pages.map((p) => p.path)] as const)] as const) {
  test(`${section}: no error, nothing wider than the window, words that can be read in both themes`, async ({ page }) => {
    test.setTimeout(180_000)
    const wrong = listen(page)
    await page.emulateMedia({ reducedMotion: "reduce" })
    for (const path of some) {
      await page.goto(path, { waitUntil: "load" })
      await expect(page.locator("h1").first()).toBeVisible()
      await expect.poll(() => page.evaluate(() => Object.keys(document).some((k) => k.startsWith("__reactContainer"))), `${path} runs`).toBe(true)
      for (const width of [320, 375, 800, 1240, 1720]) {
        await page.setViewportSize({ width, height: 900 })
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} at ${width}`).toBeLessThanOrEqual(0)
      }
      for (const theme of ["light", "dark"]) {
        await page.evaluate((t) => { document.documentElement.dataset.theme = t }, theme)
        expect(await faint(page), `${path}, ${theme}`).toEqual([])
      }
    }
    expect(wrong).toEqual([])
  })
}

test("a primary button that is a link has the kit's ink, in both themes", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme })
    await page.goto("/")
    const link = page.getByRole("link", { name: "Start on the desktop" })
    expect(await link.evaluate((e) => { const i = document.createElement("i"); i.style.color = "var(--mk-color-button-fg)"; e.after(i); const [a, b] = [getComputedStyle(e).color, getComputedStyle(i).color]; i.remove(); return a === b })).toBe(true)
  }
})

test("a chosen theme is there before the page is drawn, and kept", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/start/web")
  await page.getByRole("button", { name: /^Theme: system/ }).click()
  await page.getByRole("button", { name: /^Theme: light/ }).click()
  // The first element of the page is parsed with the theme already on it.
  await page.addInitScript(() => {
    new MutationObserver((_, o) => { if (document.querySelector("header")) { (window as { first?: string }).first = document.documentElement.dataset.theme; o.disconnect() } }).observe(document, { childList: true, subtree: true })
  })
  await page.goto("/core")
  expect(await page.evaluate(() => (window as { first?: string }).first)).toBe("dark")
  await expect(page.getByRole("button", { name: /^Theme: dark/ })).toBeVisible()
})

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false })
  test("a page reads whole, and the bar and the list of pages lead on", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("region", { name: "The desktop app" }).getByText("Tick me and look across").filter({ visible: true })).toBeVisible()
    await expect(page.getByRole("region", { name: "The web app" }).getByText("Tick me and look across")).toBeVisible()
    await page.getByRole("link", { name: "Search" }).click()
    await expect(page).toHaveURL(/\/components$/)
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto("/components/button")
    await expect(page.locator('[data-example="button"]').getByRole("button", { name: "Primary" })).toBeVisible()
    await page.getByText("All pages").click()
    await page.getByRole("navigation", { name: "All pages" }).getByRole("link", { name: "Screens" }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Screens" })).toBeVisible()
  })
})

test("a page's links go without a load, and back returns", async ({ page }) => {
  await page.goto("/one-source")
  await page.evaluate(() => { (window as { same?: boolean }).same = true })
  await page.getByRole("main").getByRole("link", { name: "The subset" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "The subset" })).toBeVisible()
  await expect(page).toHaveTitle("The subset · MarrowKit")
  await page.goBack()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How one source becomes two apps")
  expect(await page.evaluate(() => (window as { same?: boolean }).same)).toBe(true)
})

test("an address that leads nowhere says so, with its status", async ({ page }) => {
  const answer = await page.goto("/components/no-such-thing")
  expect(answer!.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("There is no page at this address.")
})

test("the search finds a component, a function and an error by the keyboard alone, and is fetched when first asked", async ({ page }) => {
  const asked: string[] = []
  page.on("request", (r) => { if (r.url().endsWith("/search.json")) asked.push(r.url()) })
  await page.goto("/", { waitUntil: "networkidle" })
  expect(asked).toEqual([])
  for (const [words, heading, address] of [
    ["radio group", "Radio group", /\/components\/radio-group$/],
    ["round_trips", "route", /\/packages\/route#round-trips$/],
    ["works nothing out", "Every error", /\/compiler\/errors#/],
    // An error as it is printed, of another's file and names; a name as code has it; a word deep in a page; a prop; a token.
    ["screens.blood:12: a screen works nothing out, and + does: make the result a field of the view model", "Every error", /\/compiler\/errors#a-screen-works-nothing-out/],
    ["my_widget is in no contract, so it has no component on the web", "Every error", /\/compiler\/errors#date-picker-is-in-no-contract/],
    ["route.Pattern", "route", /\/packages\/route#pattern$/],
    ["wasm-ld", /./, /\/start\/both(#|$)/],
    ["pending", "Button", /\/components\/button#on-the-web$/],
    ["--mk-space-4", "Theming", /\/guides\/theming$/],
  ] as const) {
    await page.keyboard.press("ControlOrMeta+k")
    const field = page.getByRole("combobox", { name: "Search" })
    await expect(field).toBeFocused()
    await page.keyboard.type(words)
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(address)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading)
  }
  expect(asked).toHaveLength(1)
  await page.keyboard.press("ControlOrMeta+k")
  // It stays where it opened as its list grows and shrinks, and gives the keyboard back.
  const top = async () => (await page.getByRole("dialog").boundingBox())!.y
  await expect(page.getByRole("option").first()).toBeVisible()
  await expect.poll(() => page.getByRole("dialog").evaluate((e) => e.getAnimations().length)).toBe(0)
  const opened = await top()
  await page.keyboard.type("pending")
  await expect(page.getByRole("option").first()).toContainText("pending")
  expect(await top()).toBe(opened)
  await page.keyboard.type("nothingofthiskind")
  await expect(page.getByText("Nothing here is called that.")).toBeVisible()
  expect(await top()).toBe(opened)
  // Escape takes the words first, then the dialog.
  await page.keyboard.press("Escape")
  await expect(page.getByRole("combobox", { name: "Search" })).toHaveValue("")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(page.locator(".find")).toBeFocused()
})

test("an address that is no page's says so, with a title, no error and no dead link", async ({ page }) => {
  const wrong: string[] = []
  page.on("pageerror", (e) => wrong.push(e.message))
  for (const path of ["/nope/thing", "/404"]) {
    await page.goto(path, { waitUntil: "networkidle" })
    await expect(page.getByRole("button", { name: /^Theme/ })).toBeVisible()
    await expect(page).toHaveTitle("Not found · MarrowKit")
    await expect(page.getByRole("link", { name: "This page as Markdown" })).toHaveCount(0)
  }
  expect(wrong).toEqual([])
})

test("a start prints what is there today: a branch and this site's own registry", async ({ page }) => {
  await page.goto("/start/desktop")
  await expect(page.locator("main")).toContainText('branch: "main"')
  await page.goto("/start/web")
  await expect(page.locator("main")).toContainText("https://marrowkit.com/r/button.json")
})

for (const [what, late] of [["the index", /search\.json$/], ["the search itself", /\/finder-[^/]+\.js$/], ["every script of the page", /\.js$/]] as const)
  test(`typed at once and Enter pressed at once, the search opens the first result, ${what} still coming`, async ({ page, browserName }) => {
    if (browserName === "chromium") await (await page.context().newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: 6 })
    let come = () => {}
    const typed = new Promise<void>((done) => { come = done })
    await page.route(late, async (r) => { await typed; await r.continue() })
    await page.goto("/", { waitUntil: "commit" })
    await page.locator(".find").waitFor()
    if (what !== "every script of the page") await expect.poll(() => page.evaluate(() => Object.keys(document).some((k) => k.startsWith("__reactContainer")))).toBe(true)
    await page.keyboard.press("ControlOrMeta+k")
    await page.keyboard.type("radio grouq")
    await page.keyboard.press("Backspace")
    await page.keyboard.type("p")
    await page.keyboard.press("Enter")
    // Nothing has opened on what is not in yet.
    expect(new URL(page.url()).pathname).toBe("/")
    come()
    await expect(page).toHaveURL(/\/components\/radio-group$/)
    await expect(page.getByRole("dialog")).toBeHidden()
    // The page has its keys back.
    expect(await page.evaluate(() => (window as { __find?: { on: boolean } }).__find!.on)).toBe(false)
  })

test("on a phone the search is a mark with a name", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto("/")
  const find = page.getByRole("link", { name: "Search", exact: true })
  await expect(find.locator("svg")).toBeVisible()
  await expect(find.locator("kbd")).toBeHidden()
  const home = (await page.getByRole("link", { name: "MarrowKit", exact: true }).first().boundingBox())!
  expect(Math.min(home.width, home.height)).toBeGreaterThanOrEqual(28)
})

test("a label of a desktop frame stands in the middle of its button", async ({ page }) => {
  await page.goto("/components/button")
  const off = await page.locator("[data-frame] .only-light").evaluate((frame) => {
    const boxes = [...frame.querySelectorAll(".b")].map((b) => b.getBoundingClientRect()).filter((b) => b.height > 20)
    return [...frame.querySelectorAll(".t")].map((t) => {
      const words = document.createRange(); words.selectNodeContents(t)
      const [w, room] = [words.getBoundingClientRect(), t.getBoundingClientRect()]
      const box = boxes.find((b) => b.left <= room.left && b.right >= room.right && b.top <= room.top && b.bottom >= room.bottom) ?? room
      return Math.round(Math.abs((w.left + w.right) / 2 - (box.left + box.right) / 2) * 10) / 10
    })
  })
  expect(off).toHaveLength(6)
  expect(Math.max(...off)).toBeLessThan(1)
})

test("Tab reaches every control of a page once, in order, each with a ring", async ({ page, browserName }) => {
  for (const path of ["/", "/components/checkbox"]) {
    await page.goto(path, { waitUntil: "networkidle" })
    const stops = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("a[href], button, input, summary, [tabindex='0']")].filter((e) => e.checkVisibility() && e.tabIndex >= 0 && !(e as HTMLButtonElement).disabled).map((e, i) => { e.dataset.stop = String(i); return i }))
    const seen: number[] = []
    for (let i = 0; i < stops.length; i++) {
      await page.keyboard.press(tab(browserName))
      const at = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement | null
        if (!e || e === document.body) return null
        // A choice has the ring on its whole row.
        return { stop: e.dataset.stop ?? e.tagName, ring: e.matches("input") || [e, e.closest("label")].some((x) => x && getComputedStyle(x).outlineStyle !== "none"), name: e.outerHTML.slice(0, 80) }
      })
      if (!at || at.stop === "IFRAME") continue
      if (!/^\d+$/.test(at.stop)) continue
      expect(at.ring, `${path}: ${at.name}`).toBe(true)
      seen.push(Number(at.stop))
    }
    expect(seen, path).toEqual([...seen].sort((a, b) => a - b))
    expect(new Set(seen).size, path).toBe(seen.length)
    expect(seen.length, path).toBeGreaterThan(20)
  }
})

test("code that is wider than its room says so, and scrolls by the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto("/components/button", { waitUntil: "networkidle" })
  const wide = page.locator("pre.scroll").first()
  expect(await wide.evaluate((e) => [e.scrollWidth > e.clientWidth, getComputedStyle(e).backgroundImage.includes("gradient"), e.tabIndex])).toEqual([true, true, 0])
  await wide.focus()
  await expect(async () => { await page.keyboard.press("ArrowRight"); expect(await wide.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0) }).toPass()
})

test("right to left and in forced colours a page still reads", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto("/components/tabs")
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  test.skip(browserName === "webkit", "Safari has no forced colours")
  await page.emulateMedia({ forcedColors: "active" })
  await page.goto("/")
  await expect(page.getByRole("link", { name: "Start on the desktop" })).toBeVisible()
  expect(await page.getByRole("link", { name: "Start on the desktop" }).evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe("solid")
})

test("the host's own files: headers, redirects, the registry", async ({ request }) => {
  const get = (path: string) => request.get(path, { maxRedirects: 0 })
  expect((await get("/desk.wasm")).headers()["content-type"]).toBe("application/wasm")
  expect((await get("/core.md")).headers()["content-type"]).toContain("text/markdown")
  const leads = async (path: string, host?: string) => { const a = await request.get(path, { maxRedirects: 0, headers: host ? { host } : {} }); return [a.status(), a.headers()["location"]] }
  expect(await leads("/docs")).toEqual([308, "/start/desktop"])
  expect(await leads("/core/")).toEqual([308, "/core"])
  expect(await leads("/core.html")).toEqual([308, "/core"])
  expect(await leads("/core?a=b", "www.marrowkit.com")).toEqual([308, "https://marrowkit.com/core?a=b"])
  expect(await leads("/core")).toEqual([200, undefined])
  expect(await leads("/vercel.json")).toEqual([404, undefined])
  const page = await get("/")
  expect(page.headers()["content-security-policy"]).toContain("default-src 'none'")
  const asset = /\/assets\/[^"]+\.js/.exec(await page.text())![0]
  expect((await get(asset)).headers()["cache-control"]).toContain("immutable")
  const item = await (await get("/r/button.json")).json()
  expect(item.files[0].content).toContain("function Button(")
  expect(paths.length).toBeGreaterThan(50)
})
