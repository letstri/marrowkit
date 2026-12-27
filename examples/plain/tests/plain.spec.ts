import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  const said: string[] = []
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") said.push(m.text()) })
  page.on("pageerror", (e) => said.push(e.message))
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Notes" })).toBeVisible()
  expect(said).toEqual([])
})

test("only the button's look is not the registry's", () => {
  const code = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/(\/\/[^\n]*\n)?const look = \{[\s\S]*?\n\}\n/, "").replace('import "./button.css"\n', "")
  expect(code("../src/components/ui/button.tsx")).toBe(code("../../../web/registry/ui/button.tsx"))
})

test("the button wears its own look and works as the kit's", async ({ page }) => {
  const save = page.getByRole("button", { name: "Save" })
  await expect(save).toHaveCSS("border-top-left-radius", "999px")
  await save.click()
  await expect(page.getByRole("region", { name: "Notifications" }).getByText("Saved")).toBeVisible()
  await page.getByRole("button", { name: "Clear" }).click()
  await expect(save).toBeDisabled()
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription(/A note needs a name/)
})

test("the kit's own dialog has the app's buttons", async ({ page }) => {
  await page.getByRole("button", { name: "Delete…" }).click()
  const ask = page.getByRole("alertdialog", { name: "Delete the note?" })
  await expect(ask.getByRole("button", { name: "Cancel" })).toHaveClass(/my-button/)
  await ask.getByRole("button", { name: "Delete" }).click()
  await expect(page.getByRole("listitem", { name: "Deleted" })).toBeVisible()
})

test("the app's CSS wins over the kit's, and the kit leaves the page alone", async ({ page }) => {
  const row = page.locator(".wide")
  await expect(row).toHaveCSS("justify-content", "space-between")
  expect((await row.boundingBox())!.width).toBe((await page.locator("main").boundingBox())!.width)
  await expect(page.getByRole("heading", { name: "Notes" })).toHaveCSS("font-size", "32px")
  await expect(page.getByRole("button", { name: "A plain button" })).toHaveCSS("border-top-style", "outset")
})
