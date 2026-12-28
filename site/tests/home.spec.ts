import { expect, test, type Page } from "@playwright/test"

const app = (page: Page) => page.getByRole("region", { name: "The app" })
const source = (page: Page) => page.getByRole("listbox")
/** The page runs: its controls are over the frame. */
const live = async (page: Page) => { await page.goto("/"); await expect(app(page).getByRole("button", { name: "Done" })).toBeAttached() }

test("a press shows the frame the program drew for it, and says what it sent", async ({ page }) => {
  const wrong: string[] = []
  page.on("console", (m) => { if (m.type() === "error") wrong.push(m.text()) })
  page.on("pageerror", (e) => wrong.push(e.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await live(page)
  await app(page).getByRole("switch", { name: "Write a test" }).click()
  await expect(app(page).getByRole("switch", { name: "Write a test" })).toBeChecked()
  await expect(app(page).getByText("1 left")).toBeVisible()
  await expect(app(page).getByText("Act.Toggle { id: 3 }")).toBeVisible()
  await app(page).getByRole("button", { name: "Done", exact: true }).click()
  await expect(app(page).getByRole("switch")).toHaveCount(2)
  await expect(app(page).getByRole("button", { name: "Done", exact: true })).toHaveAttribute("aria-pressed", "true")
  // One task is another screen, and its source is the other function.
  await app(page).getByRole("button", { name: "Open Write a test" }).click()
  await expect(source(page)).toContainText("fn one_screen")
  await app(page).getByRole("button", { name: "Back" }).click()
  await expect(source(page)).toContainText("fn list_screen")
  expect(wrong).toEqual([])
})

test("the app is worked by the keyboard, which stays in it", async ({ page, browserName }) => {
  await live(page)
  await app(page).getByRole("switch", { name: "Draw a window" }).focus()
  await page.keyboard.press("Space")
  await expect(app(page).getByRole("switch", { name: "Draw a window" })).not.toBeChecked()
  await expect(app(page).getByRole("switch", { name: "Draw a window" })).toBeFocused()
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab")
  await page.keyboard.press("Enter")
  await expect(app(page).getByRole("button", { name: "Back" })).toBeVisible()
  expect(await page.evaluate(() => Boolean(document.activeElement!.closest(".app")))).toBe(true)
})

test("a line of the source marks what it draws, by the pointer and by the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await live(page)
  await expect(page.locator(".mark-box")).toHaveCount(3)
  await source(page).getByRole("option").filter({ hasText: "text_field(" }).hover()
  await expect(page.locator(".mark-box")).toHaveCount(1)
  await source(page).focus()
  await page.keyboard.press("ArrowDown")
  await expect(source(page).getByRole("option", { selected: true })).toContainText("button(")
  await app(page).getByRole("button", { name: "Open", exact: true }).hover()
  await expect(source(page).getByRole("option", { selected: true })).toContainText("button_in(")
})

test("the app is in the page's theme, and its own button changes the app alone", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await live(page)
  const paper = () => app(page).locator(".snap .b").first().evaluate((e) => getComputedStyle(e).backgroundColor)
  await expect(app(page).getByRole("button", { name: "Light" })).toBeAttached()
  const dark = await paper()
  await app(page).getByRole("button", { name: "Light" }).click()
  await expect.poll(paper).not.toBe(dark)
  await page.getByRole("button", { name: /^Theme: system/ }).click()
  await page.getByRole("button", { name: /^Theme: light/ }).click()
  await expect(app(page).getByRole("button", { name: "Light" })).toBeAttached()
})

test("the other states are fetched when the app is first touched, once", async ({ page }) => {
  const asked: string[] = []
  page.on("request", (r) => { if (r.url().endsWith("/states.json")) asked.push(r.url()) })
  await page.goto("/", { waitUntil: "networkidle" })
  expect(asked).toEqual([])
  await app(page).getByRole("switch", { name: "Write a test" }).click()
  await expect(app(page).getByRole("switch", { name: "Write a test" })).toBeChecked()
  await app(page).getByRole("switch", { name: "Write a test" }).click()
  await expect(app(page).getByRole("switch", { name: "Write a test" })).not.toBeChecked()
  expect(asked).toHaveLength(1)
})

test("states that do not come are said, and a second press asks again", async ({ page }) => {
  let shut = true
  await page.route("**/states.json", (r) => (shut ? r.abort() : r.continue()))
  await live(page)
  await app(page).getByRole("switch", { name: "Write a test" }).click()
  await expect(app(page).getByText("The other states did not come.", { exact: false })).toBeVisible()
  shut = false
  await app(page).getByRole("switch", { name: "Write a test" }).click()
  await expect(app(page).getByRole("switch", { name: "Write a test" })).toBeChecked()
})

test("on a phone nothing of the app is cut", async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 800 })
    await live(page)
    const pane = (await page.locator(".app").boundingBox())!
    for (const words of ["Dark", "2 left"]) { const at = (await app(page).getByText(words, { exact: true }).filter({ visible: true }).first().boundingBox())!; expect(at.x + at.width).toBeLessThanOrEqual(pane.x + pane.width) }
  }
})