import { execFileSync } from "node:child_process"
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { expect, test } from "@playwright/test"
import { createServer, type ViteDevServer } from "vite"

// The dev server, on a copy of what the site is made of, whose sources these tests write over. It is
// inside this package, so that it finds the packages installed for it.
const root = fileURLToPath(new URL("../../../../", import.meta.url))
let copy: string
let server: ViteDevServer
test.describe.configure({ mode: "serial", timeout: 120_000 })

test.beforeAll(async ({}, { workerIndex }) => {
  test.setTimeout(120_000)
  copy = `${root}examples/tasks/web/dist/dev-${workerIndex}/`
  rmSync(copy, { recursive: true, force: true })
  // What Git has or would take, as check.sh has it.
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "workspace.blood", "package.lock", "desktop", "compiler", "web/registry", "web/contract.marrow", "examples/tasks"], { cwd: root, encoding: "utf8" })
  for (const f of files.split("\n")) if (f && existsSync(root + f)) cpSync(root + f, copy + f)
  // Vite finds its configuration's folder as the one it runs in, and so does marrow.
  process.chdir(`${copy}examples/tasks/web`)
  server = await (await createServer({ logLevel: "error", server: { host: "127.0.0.1", port: 0 } })).listen()
})
test.afterAll(async () => {
  await server?.close()
  rmSync(copy, { recursive: true, force: true })
})

/** Saves a source with one part of it replaced. */
function change(file: string, from: string, to: string) {
  const text = readFileSync(copy + file, "utf8")
  expect(text).toContain(from)
  writeFileSync(copy + file, text.replace(from, () => to))
}

test("a save is on the page by itself, and a refusal stands over the last page that was right", async ({ page, browserName }) => {
  const said: string[] = []
  // That a file was fetched long before it ran says how busy this machine is, not what the page does.
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !m.text().includes("was preloaded using link preload")) said.push(m.text()) })
  page.on("pageerror", (e) => said.push(e.message))
  const at = server.resolvedUrls!.local[0]
  await page.goto(`${at}tasks/1`)
  await expect(page.getByRole("heading", { name: "There is no task 1 in this browser" })).toBeVisible({ timeout: 60_000 })
  await page.goto(at)
  await expect(page.getByText("0 left")).toBeVisible({ timeout: 30_000 })
  expect(said).toEqual([])

  const screens = "examples/tasks/app/screens.blood"
  await page.getByRole("textbox").fill("Half a tho")
  let from = Date.now()
  change(screens, "What needs doing?", "What is next?")
  await expect(page.getByPlaceholder("What is next?")).toBeVisible({ timeout: 30_000 })
  const screen = Date.now() - from
  await expect(page.getByRole("textbox")).toHaveValue("Half a tho")

  from = Date.now()
  change("examples/tasks/core/core.blood", "Add the first task above.", "Nothing to do.")
  await expect(page.getByText("Nothing to do.")).toBeVisible({ timeout: 30_000 })
  const core = Date.now() - from

  const left = '"${m.left} left"'
  change(screens, left, '"${m.left + 1} left"')
  const overlay = page.locator("vite-error-overlay")
  await expect(overlay).toContainText("screens.blood:", { timeout: 30_000 })
  await expect(overlay).toContainText("a screen works nothing out, and + does: make the result a field of the view model")
  await expect(page.getByText("0 left")).toBeVisible()
  change(screens, '"${m.left + 1} left"', left)
  await expect(overlay).toHaveCount(0, { timeout: 30_000 })
  await expect(page.getByText("0 left")).toBeVisible()
  // Firefox brings back what was typed, and would bring back a button that was not disabled.
  await page.reload()
  await expect(page.getByText("0 left")).toBeVisible()
  expect(said).toEqual([])
  console.log(`${browserName}: from a save to the page, a screen ${screen} ms, the core ${core} ms`)
})
