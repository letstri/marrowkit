import { expect, test } from "@playwright/test"

test("the page is there without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "MarrowKit" })).toBeVisible()
})

test("the console is silent", async ({ page }) => {
  const said: string[] = []
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") said.push(m.text()) })
  page.on("pageerror", (e) => said.push(e.message))
  await page.goto("/", { waitUntil: "networkidle" })
  expect(said).toEqual([])
})
