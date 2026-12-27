import { readFileSync, readdirSync, existsSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Page } from "@playwright/test"
import type { Hands, Keys } from "../gen/keys.ts"
import { Desk } from "../src/desk.ts"

const root = join(import.meta.dirname, "../..")
const names = readdirSync(join(root, "web/gallery/src/examples")).map((f) => f.slice(0, -4))
const frames = [...readFileSync(join(root, "site/desk/shown.blood"), "utf8").matchAll(/^ +"([a-z-]+)" => show_/gm)].map((m) => m[1])
const keysOf = async (name: string): Promise<Keys> => (existsSync(join(root, `site/keys/${name}.ts`)) ? (await import(`../keys/${name}.ts`)).default : [])

async function open(page: Page, name: string, browser: string) {
  await page.goto("/components/" + name, { waitUntil: "networkidle" })
  const stage = page.locator(`[data-example="${name}"]`)
  const hands: Hands = {
    press: (key) => page.keyboard.press(key),
    tab: async (times = 1) => { for (let i = 0; i < times; i++) await page.keyboard.press(browser === "webkit" ? "Alt+Tab" : "Tab") },
  }
  // The keyboard goes on from the point last pressed: the stage's own corner, where nothing is.
  await stage.evaluate((e) => { const at = document.createElement("i"); at.tabIndex = -1; e.before(at); at.focus() })
  return { stage, hands }
}

for (const name of names) {
  test(`${name}: what a screen reader is given`, async ({ page, browserName }) => {
    const { stage } = await open(page, name, browserName)
    await expect(stage).toMatchAriaSnapshot({ name: name + ".aria.yml" })
  })

  test(`${name}: its keys do what its page says`, async ({ page, browserName }) => {
    const rows = (await keysOf(name)).filter((r) => r.web)
    if (!rows.length) {
      const { stage, hands } = await open(page, name, browserName)
      await hands.tab()
      await expect(stage.locator(":focus")).toHaveCount(0)
    }
    for (const r of rows) await test.step(r.key, async () => { const { stage, hands } = await open(page, name, browserName); await r.web!.run(stage, hands) })
  })
}

test("the desktop's keys do what their pages say", async () => {
  test.skip(test.info().project.name !== test.info().config.projects[0].name, "it is no browser's")
  const desk = new Desk(await WebAssembly.compile(readFileSync(join(root, "site/.gen/shown.wasm"))))
  for (const name of frames) for (const r of await keysOf(name)) if (r.desktop) {
    const { sent } = desk.show({ name, dark: false, w: 320, h: 700, keys: r.desktop.keys })
    expect(sent, `${name}, ${r.key}`).toEqual(r.desktop.sends)
  }
})
