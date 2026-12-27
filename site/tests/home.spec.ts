import { expect, test, type Page } from "@playwright/test"

const desk = (page: Page) => page.getByRole("application")
const web = (page: Page) => page.frameLocator('iframe[title^="The web app"]')
const live = async (page: Page) => { await page.goto("/"); await expect(page.locator(".specimen[data-live]")).toBeVisible({ timeout: 20_000 }) }

/** Presses words in the desktop's frame. */
async function press(page: Page, words: string) {
  const at = (await desk(page).getByText(words, { exact: true }).first().boundingBox())!
  await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2)
}

test("the two apps follow each other: a tick, a word typed, a task added, a filter", async ({ page }) => {
  const wrong: string[] = []
  page.on("console", (m) => { if (m.type() === "error") wrong.push(m.text()) })
  page.on("pageerror", (e) => wrong.push(e.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await live(page)

  // On the desktop, seen on the web.
  await press(page, "Tick me and look across")
  await expect(web(page).getByRole("checkbox", { name: "Tick me and look across" })).toBeChecked()
  await expect(page.locator(".wire")).toContainText("Msg.Toggle { id: 4 }")
  // On the web, seen on the desktop.
  await web(page).getByRole("checkbox", { name: "Run it on the desktop" }).click()
  await expect(desk(page).getByText("1 left")).toBeVisible()

  // Typed there, and here.
  await web(page).getByRole("textbox").fill("Water the plants")
  await expect(desk(page).getByText("Water the plants")).toBeVisible()
  await web(page).getByRole("textbox").press("Enter")
  await expect(desk(page).getByText("2 left")).toBeVisible()
  await press(page, "What needs doing?")
  await page.keyboard.type("Buy milk")
  await expect(web(page).getByRole("textbox")).toHaveValue("Buy milk")
  await page.keyboard.press("Enter")
  await expect(web(page).getByRole("checkbox", { name: "Buy milk" })).toBeVisible()

  // Where one is, the other is: a filter on the desktop is an address on the web.
  await press(page, "Done")
  await expect(page.locator(".address")).toHaveText("/done")
  await expect(web(page).getByRole("checkbox", { name: "Buy milk" })).toHaveCount(0)
  await web(page).getByRole("link", { name: "All", exact: true }).click()
  await expect(desk(page).getByText("Buy milk")).toBeVisible()
  expect(wrong).toEqual([])
})

test("a line of the source marks what it draws in both apps, by the pointer and by the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await live(page)
  await expect(page.locator(".mark-box")).toHaveCount(2)
  const source = page.getByRole("listbox", { name: /source/ })
  await source.getByRole("option").filter({ hasText: "checkbox(" }).hover()
  await expect(page.locator(".mark-box")).toHaveCount(8)
  await source.focus()
  await page.keyboard.press("ArrowUp")
  await expect(source.getByRole("option", { selected: true })).not.toContainText("checkbox(")
  await web(page).getByRole("textbox").hover()
  await expect(source.getByRole("option", { selected: true })).toContainText("text_field(")
})

test("both apps are in the page's theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await live(page)
  const inks = () => Promise.all([page.locator("body").evaluate((e) => getComputedStyle(e).backgroundColor), web(page).locator("body").evaluate((e) => getComputedStyle(e).backgroundColor)])
  const [dark, inside] = await inks()
  expect(inside).toBe(dark)
  await page.getByRole("button", { name: /^Theme: system/ }).click()
  await expect.poll(async () => { const [a, b] = await inks(); return a === b && a !== dark }).toBe(true)
})

test("nothing of the two apps is fetched before they are in view", async ({ page }) => {
  const asked: string[] = []
  page.on("request", (r) => { if (/desk\.wasm|\/play\/tasks\//.test(r.url())) asked.push(r.url()) })
  await page.setViewportSize({ width: 1440, height: 260 })
  await page.goto("/", { waitUntil: "networkidle" })
  await expect(desk(page).getByText("Tick me and look across").first()).toBeAttached()
  expect(asked).toEqual([])
  await page.locator(".specimen").scrollIntoViewIfNeeded()
  await expect.poll(() => asked.length).toBeGreaterThan(1)
})

test("nor at all by a reader who saves data", async ({ page }) => {
  const asked: string[] = []
  page.on("request", (r) => { if (/desk\.wasm|\/play\/tasks\//.test(r.url())) asked.push(r.url()) })
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }))
  await page.goto("/", { waitUntil: "networkidle" })
  await page.waitForTimeout(500)
  expect(asked).toEqual([])
  await expect(page.locator(".web-poster")).toBeVisible()
})

test("on a phone one app shows at a time, none of it cut", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await live(page)
  const pane = (await desk(page).boundingBox())!
  for (const words of ["Done", "3 left"]) { const at = (await desk(page).getByText(words, { exact: true }).first().boundingBox())!; expect(at.x + at.width).toBeLessThanOrEqual(pane.x + pane.width) }
  await page.getByRole("button", { name: "Web", exact: true }).click()
  await expect(web(page).getByRole("checkbox").first()).toBeVisible()
  await expect(desk(page)).toBeHidden()
})
