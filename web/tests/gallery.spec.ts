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

for (const colorScheme of ["light", "dark"] as const)
  test(`the look is the same with Tailwind and without, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    const shot = async (url: string) => {
      await page.goto(url, { waitUntil: "networkidle" })
      return page.screenshot({ fullPage: true, animations: "disabled" })
    }
    const tailwind = await shot(process.env.MK_GALLERY!)
    const plain = await shot(process.env.MK_GALLERY_PLAIN!)
    expect(tailwind.equals(plain)).toBe(true)
  })
