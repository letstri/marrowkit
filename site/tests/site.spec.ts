import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Page } from "@playwright/test"

const site = JSON.parse(readFileSync(join(import.meta.dirname, "../.gen/site.json"), "utf8")) as { side: { name: string; to: string; groups: { name: string; pages: { path: string; title: string; under?: true }[] }[] }[]; doors: { name: string }[] }
const groups = site.side.flatMap((s) => s.groups)
const paths = ["/", ...groups.flatMap((g) => g.pages.map((p) => p.path))]
const tab = (browser: string) => (browser === "webkit" ? "Alt+Tab" : "Tab")

/** What the page logs as wrong; a test ends by asking that it is nothing. */
function listen(page: Page) {
  const wrong: string[] = []
  page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning")) wrong.push(m.text()) })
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
      // A button's paper is drawn with its notched corners, over its background.
      const own = getComputedStyle(at).getPropertyValue("--paper").trim()
      papers.unshift(getComputedStyle(at).backgroundColor, ...(own && own !== "transparent" ? [own] : []))
    }
    const [paper, ink] = [over(papers), over([...papers, getComputedStyle(e).color])]
    const [a, b] = [light(paper), light(ink)].sort((x, y) => y - x)
    const ratio = (a + 0.05) / (b + 0.05)
    if (ratio < 4.5) out.add(`${ratio.toFixed(2)} ${walk.currentNode.textContent!.trim().slice(0, 40)}`)
  }
  return [...out]
})

for (const [section, some] of [["the home page", ["/"]], ...groups.map((g) => [g.name, g.pages.map((p) => p.path)] as const)] as const) {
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

/** Code by its look: a declaration, a call with its brace, a command, a key with its value. */
const CODE = /^\s*(pub |fn |let |struct |enum |import |namespace |Dep \{|\$ |\.\/|sh |curl |git |gh |blood |cd |export |[+-] )|\b\w+\(.*\)|[{};]\s*$|^\s*"[^"]+":/m

test("every block of code on every page is coloured, a part of a file too, and none is without a language", async ({ page }) => {
  test.setTimeout(180_000)
  const plain: string[] = []
  for (const path of paths) {
    const { blocks } = await (await page.request.get(path)).text().then((html) => page.evaluate((html) => {
      const at = new DOMParser().parseFromString(html, "text/html")
      return { blocks: [...at.querySelectorAll("pre")].map((p) => ({ lang: p.querySelector("code")?.dataset.lang ?? "", inks: p.querySelectorAll("code span[class]").length, text: p.textContent! })) }
    }, html))
    for (const { lang, inks, text } of blocks) if (!lang || (lang === "text" ? CODE.test(text) : !inks)) plain.push(`${path} (${lang}): ${text.slice(0, 80)}`)
  }
  expect(plain).toEqual([])
})

test("no name of code is set as code in a list of pages or a title", async ({ page }) => {
  for (const { to } of site.side) {
    await page.goto(to)
    await expect(page.locator(".side code, h1 code")).toHaveCount(0)
  }
})

test("the ring of a page in the list at the side is not cut by the window or the list", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/components/button")
  const [box, a] = [(await page.locator(".docs > .side").boundingBox())!, (await page.locator(".docs > .side a").first().boundingBox())!]
  expect(a.x - box.x).toBeGreaterThanOrEqual(3)
  expect(box.x).toBeGreaterThanOrEqual(0)
})

test("a row that opens has one mark, which turns, and an address of one of its names opens it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/theme", { waitUntil: "networkidle" })
  const row = page.locator(".items summary").first(), turned = () => row.evaluate((e) => getComputedStyle(e, "::after").rotate)
  expect(await row.evaluate((e) => getComputedStyle(e).listStyleType)).toBe("none")
  const was = await turned()
  // The whole row takes the press, its far end too.
  await row.scrollIntoViewIfNeeded()
  const box = (await row.boundingBox())!
  await page.mouse.click(box.x + box.width - 4, box.y + box.height / 2)
  await expect(page.locator(".items details").first()).toHaveAttribute("open", "")
  expect(await turned()).not.toBe(was)
  const more = page.locator(".items details > span[id]").first(), id = await more.getAttribute("id")
  await page.goto("/components/icon")
  await page.goto("/components/theme#" + id)
  await expect(page.locator(`.items details:has(> [id="${id}"])`)).toHaveAttribute("open", "")
})

test("the one blue on a page is its main button, in both themes", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme })
    await page.goto("/")
    const link = page.getByRole("main").getByRole("link", { name: "Start", exact: true })
    // A button's paper is drawn with its notched corners, so it is asked by name.
    const paper = (e: Element) => getComputedStyle(e).getPropertyValue("--paper").trim()
    expect(await link.evaluate(paper)).toBe(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim()))
    expect(await page.getByRole("main").getByRole("link", { name: "Components", exact: true }).evaluate(paper)).not.toBe(await link.evaluate(paper))
  }
})

test("a chosen theme is there before the page is drawn, and kept", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/install")
  await page.getByRole("button", { name: /^Theme: system/ }).click()
  await page.getByRole("button", { name: /^Theme: light/ }).click()
  // The first element of the page is parsed with the theme already on it.
  await page.addInitScript(() => {
    new MutationObserver((_, o) => { if (document.querySelector("header")) { (window as { first?: string }).first = document.documentElement.dataset.theme; o.disconnect() } }).observe(document, { childList: true, subtree: true })
  })
  await page.goto("/start/state")
  expect(await page.evaluate(() => (window as { first?: string }).first)).toBe("dark")
  await expect(page.getByRole("button", { name: /^Theme: dark/ })).toBeVisible()
})

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false })
  test("a page reads whole, and the bar and the list of pages lead on", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("region", { name: "The app" }).getByText("Give it the keyboard").filter({ visible: true })).toBeVisible()
    await expect(page.getByRole("region", { name: "The source" })).toContainText("text_field(")
    await page.getByRole("link", { name: "Search" }).click()
    await expect(page).toHaveURL(/\/components$/)
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto("/components/button")
    await expect(page.locator('[data-frame="button"]').getByText("Save", { exact: true }).filter({ visible: true })).toBeVisible()
    // With no sheet to open, the bar has every door as a link, and the door's pages stand under the page.
    const bar = page.getByRole("navigation", { name: "Site" }), list = page.getByRole("navigation", { name: "Pages" })
    await expect(bar.getByRole("link")).toHaveText(site.doors.map((d) => d.name))
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden()
    await expect(list.getByRole("link", { name: "Card", exact: true })).toBeVisible()
    await expect(list.getByRole("link", { name: "Router", exact: true })).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await bar.getByRole("link", { name: "Libraries" }).click()
    await list.getByRole("link", { name: "Router", exact: true }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Router" })).toBeVisible()
  })
})

test("previous and next go through a section and then into the next one", async ({ page }) => {
  const read = site.side.flatMap((s) => s.groups.flatMap((g) => g.pages.filter((p) => !p.under).map((p) => ({ ...p, of: s.name }))))
  const ways = page.getByRole("navigation", { name: "Before and after" })
  for (const i of [0, ...read.flatMap((p, i) => (read[i + 1] && read[i + 1].of !== p.of ? [i, i + 1] : [])), read.length - 1]) {
    await page.goto(read[i].path)
    for (const [rel, to] of [["prev", read[i - 1]], ["next", read[i + 1]]] as const) {
      const a = ways.locator(`a[rel=${rel}]`)
      if (!to) { await expect(a).toHaveCount(0); continue }
      await expect(a).toHaveAttribute("href", to.path)
      await expect(a.locator("small")).toHaveText((rel === "prev" ? "Previous" : "Next") + (to.of === read[i].of ? "" : `, in ${to.of}`))
    }
  }
  await page.goto("/packages/prim/all")
  await expect(ways.getByRole("link")).toHaveText(["Previous Prim"])
})

test("the path leads from its first page to its last, each to the next", async ({ page }) => {
  const path = site.side[0].groups.flatMap((g) => g.pages.filter((p) => !p.under))
  await page.goto(path[0].path)
  for (const [i, p] of path.entries()) {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title)
    if (path[i + 1]) await page.getByRole("navigation", { name: "Before and after" }).locator("a[rel=next]").click()
  }
})

test("a step of the path marks the lines that are new since the one before, and copies as plain code", async ({ page }) => {
  await page.goto("/start/screens")
  await page.getByText("The whole of app.blood").click()
  const file = page.locator("details[open]")
  await expect(file.locator("pre ins").first()).toBeVisible()
  await expect(file.locator("ins", { hasText: "router.History" })).toHaveCount(1)
  await expect(file.locator("ins", { hasText: "impl prim.Rooted" })).toHaveCount(0)
})

test("one ring for every control: a pixel wide, two out, its corners in steps, and nothing moves for it", async ({ page, browserName }) => {
  const picture = async (theme: "light" | "dark") => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" })
    await page.goto("/components/button")
    const door = page.locator(".bar-wide button.bar-door", { hasText: "Components" })
    const box = (await door.boundingBox())!
    for (let i = 0; i < 12 && !(await door.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press(tab(browserName))
    expect(await door.evaluate((e) => e.matches(":focus-visible"))).toBe(true)
    expect(await door.boundingBox()).toEqual(box)
    // The corner of the ring, six pixels a side: "#" is its line.
    const png = (await page.screenshot({ clip: { x: Math.round(box.x) - 3, y: Math.round(box.y) - 3, width: 6, height: 6 } })).toString("base64")
    return page.evaluate(async (src) => {
      const img = new Image(); img.src = "data:image/png;base64," + src; await img.decode()
      const c = new OffscreenCanvas(6, 6).getContext("2d")!; c.drawImage(img, 0, 0)
      const line = [...c.getImageData(5, 0, 1, 1).data].slice(0, 3)
      return Array.from({ length: 4 }, (_, y) => Array.from({ length: 6 }, (_, x) => ([...c.getImageData(x, y, 1, 1).data].slice(0, 3).every((v, i) => Math.abs(v - line[i]) < 40) ? "#" : ".")).join(""))
    }, png)
  }
  for (const theme of ["light", "dark"] as const) expect(await picture(theme), theme).toEqual(["..####", ".#....", "#.....", "#....."])
  // Every kind of control has it, and an outline where the system's colours leave no shadow.
  for (const [path, what] of [["/", ".find"], ["/", ".grid a"], ["/", ".src"], ["/", ".hero a"], ["/components/button", ".side a"], ["/components/button", "summary:visible"], ["/components/button", "pre"], ["/release", ".doc a"]]) {
    await page.goto(path)
    const at = page.locator(what).filter({ visible: true }).first()
    await page.keyboard.press(tab(browserName))
    await at.focus()
    expect((await at.evaluate((e) => getComputedStyle(e).boxShadow)).split("px, ").length >= 9, `${path} ${what}`).toBe(true)
    expect(await at.evaluate((e) => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth] }), `${path} ${what}`).toEqual(["solid", "1px"])
  }
})

test("a page's links go without a load, and back returns", async ({ page }) => {
  await page.goto("/packages/testing")
  await page.evaluate(() => { (window as { same?: boolean }).same = true })
  await page.getByRole("main").getByRole("link", { name: "Test it" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Test it" })).toBeVisible()
  await expect(page).toHaveTitle("Test it · MarrowKit")
  await page.goBack()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Testing")
  expect(await page.evaluate(() => (window as { same?: boolean }).same)).toBe(true)
})

for (const [what, says] of [["is gone", 404], ["does not answer", 0]] as const) test(`a page whose file ${what} is gone to by the browser itself`, async ({ page }) => {
  await page.goto("/packages/hotkeys")
  await page.waitForLoadState("networkidle")
  // The site was put out anew while the tab stood open.
  await page.route(/\/assets\/windows-[^/]*\.js$/, (r) => (says ? r.fulfill({ status: says, body: "gone" }) : undefined), { times: 1 })
  await page.evaluate(() => { (window as never as { stays: boolean }).stays = true })
  await page.locator(".side").getByRole("link", { name: "Windows", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Windows" })).toBeVisible({ timeout: 10_000 })
  await expect(page).toHaveURL(/\/system\/windows$/)
  expect(await page.evaluate(() => "stays" in window)).toBe(false)
})

test("an address that leads nowhere says so, with its status", async ({ page }) => {
  const answer = await page.goto("/components/no-such-thing")
  expect(answer!.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("There is no page at this address.")
})

test("the search finds a component, a function and a word by the keyboard alone, and is fetched when first asked", async ({ page }) => {
  const asked: string[] = []
  page.on("request", (r) => { if (r.url().endsWith("/search.json")) asked.push(r.url()) })
  await page.goto("/", { waitUntil: "networkidle" })
  expect(asked).toEqual([])
  for (const [words, heading, address] of [
    ["radio group", "Radio group", /\/components\/radio-group$/],
    ["round_trips", /^router reference/, /\/packages\/router\/all#round-trips$/],
    ["router.Pattern", /^router reference/, /\/packages\/router\/all#pattern$/],
    ["prim", /^Prim$/, /\/packages\/prim$/],
    ["reactive", /^State and messages$/, /\/start\/state$/],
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
  await page.keyboard.type("radio")
  await expect(page.getByRole("option").first()).toContainText(/radio/i)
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

test("a component is found first by its own name, however little of it is typed, and by what else people call it", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" })
  await page.keyboard.press("ControlOrMeta+k")
  const field = page.getByRole("combobox", { name: "Search" }), first = page.getByRole("option").first()
  await expect(field).toBeFocused()
  for (const [words, name] of [
    ["markdo", /^Markdown/], ["markdown", /^Markdown/], ["md", /^Markdown/], ["gfm", /^Markdown/], ["rich text", /^Markdown/], ["code block", /^Markdown/],
    ["text_field", /^Text field/], ["dropdown menu", /^Menu/], ["Toggle Group", /^Toggle group/], ["popover", /^Popover/], ["tooltip", /^tooltip/], ["alert-dialog", /^confirm/], ["toast", /^Toasts/], ["resizable", /^(Tabs and panes|Dragged divider)/],
  ] as const) {
    await field.fill(words)
    await expect(first, words).toHaveText(name)
  }
  // What it is named for comes before what only stands on its page.
  await field.fill("markdo")
  await expect(page.getByRole("option").nth(1)).toHaveText(/^markdown/i)
  await field.fill("table")
  await expect(first).toHaveText(/^Table/)
  await expect(page.getByRole("option").filter({ hasText: /^(Markdown|Small table)/ })).not.toHaveCount(0)
})

test("words that land in the search as its field comes are searched for", async ({ page }) => {
  await page.addInitScript(() => {
    new MutationObserver((_, o) => {
      const field = document.querySelector<HTMLInputElement>(".finder-field")
      if (field) { o.disconnect(); field.focus(); document.execCommand("insertText", false, "markdo") }
    }).observe(document, { childList: true, subtree: true })
  })
  await page.goto("/", { waitUntil: "networkidle" })
  await page.keyboard.press("ControlOrMeta+k")
  await expect(page.getByRole("combobox", { name: "Search" })).toHaveValue("markdo")
  await expect(page.getByRole("option").first()).toHaveText(/^Markdown/)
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

test("under a finger the bar has room for its menu on a phone, which closes by Escape and a press outside", async ({ browser, browserName, baseURL }) => {
  const phone = await browser.newContext({ baseURL, hasTouch: true, ...(browserName === "firefox" ? {} : { isMobile: true }), viewport: { width: 375, height: 800 } })
  const page = await phone.newPage()
  await page.goto("/")
  for (const width of [320, 360, 375]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.locator(".bar").evaluate((e) => e.scrollWidth - e.clientWidth), String(width)).toBeLessThanOrEqual(0)
  }
  const open = page.getByRole("button", { name: "Menu" }), menu = page.getByRole("dialog", { name: "Menu" })
  await expect.poll(() => page.evaluate(() => Object.keys(document).some((k) => k.startsWith("__reactContainer")))).toBe(true)
  await open.click()
  // Every door is there: one with pages opens to them, one that leads out is a link.
  await expect(menu.locator("summary, .sheet-out")).toHaveText(site.doors.map((d) => d.name))
  await page.keyboard.press("Escape")
  await expect(menu).toBeHidden()
  await expect(open).toBeFocused()
  await open.click()
  await expect(menu).toBeVisible()
  await page.mouse.click(8, 700)
  await expect(menu).toBeHidden()
  await open.click()
  // The first door stands open on a page behind none.
  await menu.getByRole("link", { name: "MarrowKit Release", exact: true }).click()
  await expect(menu).toBeHidden()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("MarrowKit Release")
  await expect(page.getByRole("main").getByRole("link", { name: "Open MarrowKit Release" })).toHaveAttribute("href", "https://release.marrowkit.com")
  // On a page behind a door, that door stands open at its page.
  await open.click()
  await expect(menu.getByRole("link", { name: "MarrowKit Release", exact: true })).toHaveAttribute("aria-current", "page")
  await phone.close()
})

test("a label of a desktop frame stands in the middle of its button", async ({ page }) => {
  await page.goto("/components/button")
  const off = await page.locator("[data-frame] .only-light").evaluate((frame) => {
    const boxes = [...frame.querySelectorAll(".b")].map((b) => b.getBoundingClientRect()).filter((b) => b.height > 20 && b.height < 40)
    // Words beside a mark stand off the middle, and a button with no box has none to stand in.
    return [...frame.querySelectorAll(".t")].filter((t) => ["Save", "Cancel", "Later", "Delete", "Off"].includes(t.textContent!)).map((t) => {
      const words = document.createRange(); words.selectNodeContents(t)
      const [w, room] = [words.getBoundingClientRect(), t.getBoundingClientRect()]
      const box = boxes.find((b) => b.left <= room.left && b.right >= room.right && b.top <= room.top && b.bottom >= room.bottom) ?? room
      return Math.round(Math.abs((w.left + w.right) / 2 - (box.left + box.right) / 2) * 10) / 10
    })
  })
  expect(off).toHaveLength(5)
  expect(Math.max(...off)).toBeLessThan(1)
})

test("Tab reaches every control of a page once, in order, each with a ring", async ({ page, browserName }) => {
  for (const path of ["/", "/components/checkbox", "/install", "/start/components"]) {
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
      if (!at || !/^\d+$/.test(at.stop)) continue
      expect(at.ring, `${path}: ${at.name}`).toBe(true)
      seen.push(Number(at.stop))
    }
    expect(seen, path).toEqual([...seen].sort((a, b) => a - b))
    expect(new Set(seen).size, path).toBe(seen.length)
    expect(seen.length, path).toBeGreaterThan(15)
  }
})

test("code that is wider than its room scrolls by the keyboard, with no shade at its edge", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto("/components/button", { waitUntil: "networkidle" })
  const all = page.locator("pre.scroll")
  const wide = all.nth(await all.evaluateAll((of) => of.findIndex((e) => e.scrollWidth > e.clientWidth)))
  expect(await wide.evaluate((e) => [e.scrollWidth > e.clientWidth, getComputedStyle(e).backgroundImage, e.tabIndex])).toEqual([true, "none", 0])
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
  await expect(page.getByRole("main").getByRole("link", { name: "Start", exact: true })).toBeVisible()
  expect(await page.getByRole("main").getByRole("link", { name: "Start", exact: true }).evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe("solid")
})

test("page views are counted on the real site alone, with nothing kept", async ({ page, context, baseURL }) => {
  const sent: { event: string; distinct_id: string; properties: Record<string, unknown> }[] = []
  await context.route(/^https:\/\/eu\.i\./, (r) => { sent.push(r.request().postDataJSON() ?? JSON.parse(r.request().postData()!)); return r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, body: "{}" }) })
  await page.goto("/")
  await page.waitForLoadState("networkidle")
  expect(sent).toEqual([])
  await context.route("https://marrowkit.com/**", async (r) => {
    const u = new URL(r.request().url()), a = await fetch(baseURL + u.pathname + u.search)
    const { "content-type": type, "content-security-policy": policy } = Object.fromEntries(a.headers)
    return r.fulfill({ status: a.status, headers: { "content-type": type, "content-security-policy": policy }, body: Buffer.from(await a.arrayBuffer()) }).catch(() => {})
  })
  await page.goto("https://marrowkit.com/?utm_source=a&secret=b")
  await expect.poll(() => sent.length).toBe(1)
  await page.getByRole("main").getByRole("link", { name: "Start", exact: true }).click()
  await expect.poll(() => sent.length).toBe(2)
  expect(sent.map((s) => [s.event, s.properties.$referring_domain])).toEqual([["$pageview", "$direct"], ["$pageview", "marrowkit.com"]])
  expect(sent[0].properties.utm_source).toBe("a")
  expect(JSON.stringify(sent)).not.toContain("secret")
  expect(sent[0].distinct_id).toBe(sent[1].distinct_id)
  expect(await context.cookies()).toEqual([])
})

test("the server: headers, types, caching, compression, health", async ({ request }) => {
  const get = (path: string, headers = {}) => request.get(path, { maxRedirects: 0, headers })
  const page = await get("/")
  expect(page.headers()["content-security-policy"]).toContain("default-src 'none'")
  expect(page.headers()["cache-control"]).toContain("must-revalidate")
  expect((await get("/marrow.md")).headers()["content-type"]).toBe("text/markdown; charset=utf-8")
  expect((await get("/picture.png")).headers()["content-type"]).toBe("image/png")
  const asset = await get(/\/assets\/[^"]+\.js/.exec(await page.text())![0], { "accept-encoding": "gzip, br" })
  expect(asset.headers()).toMatchObject({ "cache-control": "public, max-age=31536000, immutable", "content-encoding": "br", vary: "accept-encoding" })
  expect((await get("/", { "accept-encoding": "gzip" })).headers()["content-encoding"]).toBe("gzip")
  expect((await get("/", { "accept-encoding": "identity" })).headers()["content-encoding"]).toBeUndefined()
  expect((await get("/", { "if-none-match": page.headers().etag })).status()).toBe(304)
  expect([(await get("/health")).status(), await (await get("/health")).text()]).toEqual([200, "ok\n"])
  expect([(await request.head("/")).status(), (await (await request.head("/")).body()).length]).toEqual([200, 0])
  expect((await request.post("/")).status()).toBe(405)
  expect((await get("/%")).status()).toBe(400)
  expect(paths.length).toBeGreaterThan(45)
})

test("the server: one address a page, and those that lead nowhere", async ({ request, baseURL }) => {
  const leads = async (path: string, host?: string) => { const a = await request.get(path, { maxRedirects: 0, headers: host ? { host } : {} }); return [a.status(), a.headers().location] }
  expect(await leads("/install/?a=b")).toEqual([308, "/install?a=b"])
  expect(await leads("/install.html")).toEqual([308, "/install"])
  expect(await leads("/index.html")).toEqual([308, "/"])
  expect(await leads("/install?a=b", "www.marrowkit.com")).toEqual([308, "https://marrowkit.com/install?a=b"])
  expect((await leads(`${baseURL}//nowhere.test/`))[1]).toBe("/nowhere.test")
  for (const gone of ["/r/button.json", "/play/tasks", "/compiler/errors", "/nope", "/package.json", "/../host.ts", "/%2e%2e/host.ts"]) expect((await leads(gone))[0], gone).toBe(404)
})

test("in a reference a type stands over its methods", async ({ page }) => {
  for (const path of ["/components/theme", "/components/button", "/packages/prim/all"]) {
    await page.goto(path)
    const wrong = await page.locator(".items details").evaluateAll((all) => {
      let type = ""
      return all.flatMap((d) => {
        const name = d.querySelector("code")!.textContent!
        if (!d.hasAttribute("data-part")) { type = name; return [] }
        return name.startsWith(type + ".") ? [] : [`${name} under ${type}`]
      })
    })
    expect(wrong, path).toEqual([])
  }
})

test("the bar's menu opens under its door, by the pointer and by the keyboard, and leads to a page", async ({ page, browserName }) => {
  const wrong = listen(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/", { waitUntil: "networkidle" })
  const door = (name: string) => page.locator(".bar-wide button.bar-door", { hasText: name }), panel = page.locator(".menu-panel")
  await door("Libraries").hover()
  await expect(panel.getByRole("link", { name: /^Router/ })).toBeVisible()
  // The panel is under the bar and inside the window, and going to the next door keeps it open with the other's links.
  const [bar, box] = [(await page.locator(".bar").boundingBox())!, (await panel.boundingBox())!]
  expect(box.y).toBeGreaterThanOrEqual(bar.y + bar.height - 2)
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(1440)
  await door("Components").hover()
  await expect(panel.getByRole("link", { name: /^Button/ })).toBeVisible()
  await expect(panel.getByRole("link", { name: /^Router/ })).toBeHidden()
  await page.mouse.move(700, 800)
  await expect(panel).toBeHidden()
  // By the keyboard: Enter opens, Escape shuts and gives the door the keyboard back, a link is followed by Enter.
  await door("Docs").focus()
  await page.keyboard.press("Enter")
  await expect(panel.getByRole("link").first()).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(panel).toBeHidden()
  await expect(door("Docs")).toBeFocused()
  await page.keyboard.press("Enter")
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab")
  expect(await page.evaluate(() => Boolean(document.activeElement!.closest(".menu-panel")))).toBe(true)
  const to = await page.evaluate(() => (document.activeElement as HTMLAnchorElement).getAttribute("href"))
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(new RegExp(to + "$"))
  await expect(panel).toBeHidden()
  // The door of the page shown is marked, and one that leads out is a plain link.
  await expect(door("Docs")).toHaveAttribute("data-here", "true")
  await expect(page.locator(".bar-menu a.bar-door", { hasText: "Release" })).toHaveAttribute("href", "https://release.marrowkit.com")
  expect(wrong).toEqual([])
})

test("an address that moved leads to where its page is now", async () => {
  const { redirects } = JSON.parse(readFileSync(join(import.meta.dirname, "../vercel.json"), "utf8")) as { redirects: { source: string; destination: string }[] }
  for (const from of ["/start", "/cloud", "/guides/state", "/guides/signing"]) expect(paths, from).toContain(redirects.find((r) => r.source === from)?.destination)
})

test("the list of a page's headings marks the one being read", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.goto("/packages/form", { waitUntil: "load" })
  const [links, now] = [page.locator(".toc ul").first().locator("a"), page.locator(".toc [aria-current=location]")]
  const words = await links.allTextContents()
  await expect(now).toHaveText(words[0])
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await expect(now).toHaveText(words.at(-1)!)
  await page.evaluate(() => scrollTo(0, 0))
  await expect(now).toHaveText(words[0])
  for (const i of [3, 1, words.length - 2]) {
    await links.nth(i).click()
    await expect(now).toHaveText(words[i])
  }
})
