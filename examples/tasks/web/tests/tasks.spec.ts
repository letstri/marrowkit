import { readFileSync } from "node:fs"
import { expect, test, type Page, type Request } from "@playwright/test"
import type { Task } from "../src/marrow/types"

const KEY = "marrowkit-tasks"
const two: Task[] = [{ id: 1, title: "Read the README", done: true }, { id: 2, title: "Copy the kit", done: false }]

/** Has the browser keep these tasks before any page is opened; a string is kept as it is. */
const save = (page: Page, tasks: Task[] | string) =>
  page.context().addInitScript(([k, v]) => { if (localStorage.getItem(k) === null) localStorage.setItem(k, v) }, [KEY, typeof tasks === "string" ? tasks : JSON.stringify(tasks)] as const)
const kept = (page: Page) => page.evaluate((k) => localStorage.getItem(k), KEY)

/** What the console said, and what the page threw. A browser's own line for an answer of 404 is no fault. */
function heard(page: Page) {
  const said: string[] = []
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/status of 404/.test(m.text())) said.push(m.text()) })
  page.on("pageerror", (e) => said.push(e.message))
  return said
}
const field = (page: Page) => page.getByRole("textbox", { name: "What needs doing?" })
const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true })
const title = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true })
/** The page is alive once the core has said how many tasks there are. */
const alive = (page: Page) => expect(page.getByText(/^\d+ left$/)).toBeVisible()

// Addresses

const shown = { "/": "All", "/open": "Open", "/done": "Done" }

test("each filter is a page of its own, there without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  for (const [at, name] of Object.entries(shown)) {
    await page.goto(at)
    await expect(title(page, "Tasks")).toBeVisible()
    await expect(field(page)).toBeVisible()
    for (const [to, other] of Object.entries(shown)) {
      await expect(link(page, other)).toHaveAttribute("href", to)
      expect(await link(page, other).getAttribute("aria-current")).toBe(other === name ? "page" : null)
    }
    // Nobody has looked yet, so nothing is said of how many tasks there are.
    await expect(page.getByText("Nothing here")).toHaveCount(0)
    await expect(page.getByText(/left$/)).toHaveCount(0)
  }
  await page.goto("/tasks/7")
  await expect(title(page, "Task 7")).toBeVisible()
})

// React's error 418: a query is no part of a file's name, so /?show=open was once written over /.
test("a query makes no page: each file is its own address, and one with a query is the page without it", async ({ page }) => {
  for (const [at, name] of Object.entries(shown)) {
    const html = readFileSync(new URL(`../dist/client${at === "/" ? "" : at}/index.html`, import.meta.url), "utf8")
    expect(html.match(/<a [^>]*aria-current="page"[^>]*>/g)).toHaveLength(1)
    expect(html).toContain(`<title>${name === "All" ? "Tasks" : `${name} tasks`}</title>`)
  }
  const said = heard(page)
  await page.goto("/?show=open")
  await alive(page)
  await expect(link(page, "All")).toHaveAttribute("aria-current", "page")
  expect(said).toEqual([])
})

for (const [what, tasks] of [["no tasks", null], ["tasks", two]] as const) {
  test(`every address hydrates in silence, with ${what}`, async ({ page }) => {
    if (tasks) await save(page, tasks)
    const said = heard(page)
    for (const at of ["/", "/open", "/done", "/tasks/2", "/tasks/99", "/nowhere"]) {
      // Once: WebKit does not take a preloaded core for the one that is fetched, and says so only seconds later.
      let cores = 0
      const count = (r: Request) => { if (/core.*\.wasm/.test(r.url())) cores++ }
      page.on("request", count)
      await page.goto(at, { waitUntil: "networkidle" })
      page.off("request", count)
      expect(cores, at).toBe(1)
    }
    expect(said).toEqual([])
  })
}

test("an address that leads nowhere says so, and the way out works", async ({ page }) => {
  await save(page, two)
  for (const at of ["/nowhere", "/tasks", "/tasks/two", "/tasks/0", "/tasks/02", "/tasks/0x2", "/tasks/2/more"]) {
    expect((await page.goto(at))?.status(), at).toBe(404)
    await expect(title(page, "There is no page at this address")).toBeVisible()
  }
  expect((await page.goto("/tasks/99"))?.status()).toBe(200)
  await expect(title(page, "There is no task 99 in this browser")).toBeVisible()
  await link(page, "All tasks").click()
  await expect(page).toHaveURL("/")
  await expect(link(page, "Open Copy the kit")).toBeVisible()
})

test("links are links: a new tab, back, forward and a reload", async ({ page, context }) => {
  await save(page, two)
  await page.goto("/")
  await alive(page)
  const opened = context.waitForEvent("page")
  await link(page, "Open Copy the kit").click({ modifiers: ["ControlOrMeta"] })
  const other = await opened
  await expect(title(other, "Copy the kit")).toBeVisible()
  await expect(page).toHaveURL("/")
  // The first page of a tab has none before it: Back is then the list.
  await other.getByRole("button", { name: "Back" }).click()
  await expect(other).toHaveURL("/")
  await expect(link(other, "Open Copy the kit")).toBeVisible()

  await link(page, "Done").click()
  await expect(page).toHaveURL("/done")
  await expect(page).toHaveTitle("Done tasks")
  await link(page, "Open Read the README").click()
  await expect(page).toHaveURL("/tasks/1")
  await page.goBack()
  await expect(page).toHaveURL("/done")
  await expect(page.getByRole("listitem")).toHaveCount(1)
  await page.goForward()
  await expect(title(page, "Read the README")).toBeVisible()
  await page.reload()
  await expect(title(page, "Read the README")).toBeVisible()
  await page.getByRole("button", { name: "Back" }).click()
  await expect(page).toHaveURL("/done")
})

test("another filter is not another screen: focus and what is being typed stay", async ({ page }) => {
  await save(page, two)
  await page.goto("/")
  await alive(page)
  await field(page).fill("Half a tho")
  await link(page, "Open").focus()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL("/open")
  await expect(link(page, "Open")).toBeFocused()
  await expect(field(page)).toHaveValue("Half a tho")
  await field(page).focus()
  await page.goBack()
  await expect(page).toHaveURL("/")
  await expect(field(page)).toBeFocused()
})

// What is kept

test("a task lasts, and a page never says there are none before it has looked", async ({ page }) => {
  await save(page, [])
  await page.goto("/")
  await expect(page.getByText("Add the first task above.")).toBeVisible()
  await field(page).fill("  Buy milk ")
  await field(page).press("Enter")
  await expect(page.getByRole("status").or(page.getByRole("region")).getByText("Added").first()).toBeVisible()
  await expect(field(page)).toHaveValue("")
  // Every state the page goes through from here on, by its text.
  await page.addInitScript(() => {
    const w = window as unknown as { empty: boolean }
    new MutationObserver(() => { w.empty ||= /Nothing here|\b0 left/.test(document.body?.innerText ?? "") }).observe(document, { childList: true, subtree: true, characterData: true })
  })
  await page.reload()
  await expect(page.getByRole("checkbox", { name: "Buy milk" })).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { empty?: boolean }).empty ?? false)).toBe(false)
})

for (const [what, text] of [["not JSON", "[{"], ["not tasks", '[{"id":"one"}]'], ["null", "null"]]) {
  test(`what is kept and cannot be read (${what}) is said, and never written over`, async ({ page }) => {
    await save(page, text)
    await page.goto("/")
    await expect(page.getByText("The saved tasks cannot be read")).toBeVisible()
    await field(page).fill("One more")
    await field(page).press("Enter")
    await page.getByRole("checkbox", { name: "One more" }).click()
    expect(await kept(page)).toBe(text)
  })
}

test("a browser that keeps nothing says so, and the page works", async ({ page }) => {
  const said = heard(page)
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("no", "SecurityError") } }))
  await page.goto("/")
  await expect(page.getByText("Nothing is saved here")).toBeVisible()
  await field(page).fill("For now")
  await field(page).press("Enter")
  await expect(page.getByRole("checkbox", { name: "For now" })).toBeVisible()
  expect(said).toEqual([])
})

test("a full store says so, and keeps what it had", async ({ page }) => {
  await save(page, two)
  await page.goto("/")
  await alive(page)
  await page.evaluate(() => {
    for (let size = 1 << 22; size >= 1; size >>= 1) for (;;) try { localStorage.setItem(`fill${size}-${Math.random()}`, "x".repeat(size)) } catch { break }
  })
  await field(page).fill("One too many, at some length so that it cannot fit in what is left")
  await field(page).press("Enter")
  await expect(page.getByText("Not saved")).toBeVisible()
  expect(JSON.parse((await kept(page))!)).toEqual(two)
})

test("two tabs keep each other's tasks", async ({ page, context }) => {
  await page.goto("/")
  await alive(page)
  const other = await context.newPage()
  await other.goto("/open")
  await alive(other)
  for (const [at, name] of [[page, "From one"], [other, "From the other"], [page, "From one again"]] as const) {
    await field(at).fill(name)
    await field(at).press("Enter")
    for (const p of [page, other]) await expect(p.getByRole("checkbox", { name, exact: true })).toBeVisible()
  }
  expect(JSON.parse((await kept(page))!).map((t: Task) => t.id)).toEqual([1, 2, 3])
})

// The core

test("the page is there before its core; one that does not come is said, and asked for again", async ({ page }) => {
  await save(page, two)
  const thrown: string[] = []
  page.on("pageerror", (e) => thrown.push(e.message))
  await page.route(/core.*\.wasm/, (r) => r.abort())
  await page.goto("/")
  await expect(title(page, "Tasks")).toBeVisible()
  await expect(page.getByRole("alert")).toContainText("This page did not load whole")
  // Asked for in vain, the page stays as it is.
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("alert")).toBeVisible()
  await page.unroute(/core.*\.wasm/)
  await page.getByRole("button", { name: "Try again" }).click()
  await alive(page)
  await expect(page.getByText("This page did not load whole")).toHaveCount(0)
  await page.getByRole("checkbox", { name: "Copy the kit" }).click()
  await expect(page.getByText("0 left")).toBeVisible()
  expect(thrown).toEqual([])
})

test("what is typed before the core comes is not lost", async ({ page }) => {
  let go = () => {}
  const held = new Promise<void>((done) => { go = done })
  await page.route(/core.*\.wasm/, async (r) => { await held; await r.continue() })
  await page.goto("/", { waitUntil: "commit" })
  await field(page).pressSequentially("Early")
  go()
  await alive(page)
  await expect(field(page)).toHaveValue("Early")
  await field(page).press("Enter")
  await expect(page.getByRole("checkbox", { name: "Early" })).toBeVisible()
})

// By keyboard, by ear, by eye

test("everything by keyboard alone, and a new screen's title takes it", async ({ page, browserName }) => {
  // Safari's Tab goes to links only with Option held.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"
  await page.goto("/")
  await alive(page)
  await page.keyboard.press(tab)
  await expect(field(page)).toBeFocused()
  await page.keyboard.type("By hand")
  await page.keyboard.press("Enter")
  await expect(field(page)).toBeFocused()
  // The button has nothing to add now, so it is no stop; then the three filters.
  for (const name of ["All", "Open", "Done"]) { await page.keyboard.press(tab); await expect(link(page, name)).toBeFocused() }
  await page.keyboard.press(tab)
  await expect(page.getByRole("checkbox", { name: "By hand" })).toBeFocused()
  await page.keyboard.press("Space")
  await expect(page.getByRole("checkbox", { name: "By hand" })).toBeChecked()
  await page.keyboard.press(tab)
  await page.keyboard.press("Enter")
  await expect(title(page, "By hand")).toBeFocused()
  await page.keyboard.press(tab)
  await page.keyboard.press("Space")
  await expect(page.getByRole("switch", { name: "Done" })).not.toBeChecked()
  await page.keyboard.press(tab)
  await page.keyboard.press("Enter")
  await expect(title(page, "Tasks")).toBeFocused()
})

test("what a screen reader is told", async ({ page }) => {
  await save(page, two)
  await page.goto("/open")
  await alive(page)
  await expect(page.getByRole("main")).toMatchAriaSnapshot(`
    - main:
      - heading "Tasks" [level=1]
      - textbox "What needs doing?"
      - button "Add" [disabled]
      - link "All":
        - /url: /
      - link "Open":
        - /url: /open
      - link "Done":
        - /url: /done
      - text: 1 left
      - list:
        - listitem:
          - checkbox "Copy the kit"
          - link "Open Copy the kit":
            - /url: /tasks/2
  `)
  await expect(link(page, "Open")).toHaveAttribute("aria-current", "page")
  await page.goto("/tasks/1")
  await expect(title(page, "Read the README")).toBeVisible()
  await expect(page.getByRole("main")).toMatchAriaSnapshot(`
    - main:
      - heading "Read the README" [level=1]
      - text: Done Done
      - switch "Done" [checked]
      - button "Back"
  `)
})

test("dark and light are the system's, from the first paint", async ({ browser }) => {
  const paper = async (colorScheme: "dark" | "light", javaScriptEnabled: boolean) => {
    const page = await (await browser.newContext({ colorScheme, javaScriptEnabled })).newPage()
    await page.goto("/")
    if (javaScriptEnabled) await alive(page)
    return page.locator("body").evaluate((b) => getComputedStyle(b).backgroundColor)
  }
  const [dark, light] = [await paper("dark", false), await paper("light", false)]
  expect(dark).not.toBe(light)
  expect([await paper("dark", true), await paper("light", true)]).toEqual([dark, light])
})

test("Reduce Motion: a toast travels nowhere", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await alive(page)
  await field(page).fill("Still")
  await field(page).press("Enter")
  await expect(page.getByText("Added")).toBeVisible()
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSTransition && !["opacity"].includes(a.transitionProperty) && a.effect!.getComputedTiming().activeDuration !== 0).length)).toBe(0)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--mk-rise"))).toBe("0px")
})

for (const width of [375, 1280]) {
  test(`long titles stay in a page ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await save(page, [{ id: 1, title: "A title that goes on and on, ".repeat(12), done: false }, { id: 2, title: "Unbroken".repeat(40), done: true }])
    for (const at of ["/", "/tasks/1", "/tasks/2"]) {
      await page.goto(at)
      await expect(page.getByText(/A title that|Unbroken/).first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth), at).toBe(width)
      for (const box of await page.locator("a, button, label").evaluateAll((all) => all.map((e) => e.getBoundingClientRect().right))) expect(box).toBeLessThanOrEqual(width)
    }
  })
}

test("a thousand tasks", async ({ page }) => {
  await save(page, Array.from({ length: 1000 }, (_, i) => ({ id: i + 1, title: `Task number ${i + 1}`, done: i % 2 === 0 })))
  await page.goto("/")
  await expect(page.getByRole("listitem")).toHaveCount(1000)
  // From the key to the frame that shows it, in the page's own clock.
  const took = (key: string, rows: number) => page.evaluate(([key, rows]) => new Promise<number>((done) => {
    const from = performance.now()
    const look = () => (document.querySelectorAll("main li").length === rows ? requestAnimationFrame(() => done(Math.round(performance.now() - from))) : requestAnimationFrame(look))
    const at = document.activeElement!
    if (key === "Enter") at.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
    else (at as HTMLElement).click()
    look()
  }), [key, rows] as const)
  await field(page).fill("One more")
  const typed = await page.evaluate(() => new Promise<number>((done) => {
    const at = document.activeElement as HTMLInputElement
    const from = performance.now()
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(at, "One more.")
    at.dispatchEvent(new Event("input", { bubbles: true }))
    requestAnimationFrame(() => setTimeout(() => done(Math.round(performance.now() - from))))
  }))
  const add = await took("Enter", 1001)
  await link(page, "Open").focus()
  const filter = await took("click", 501)
  console.log(`a thousand tasks: a letter typed ${typed} ms, a task added ${add} ms, filtered ${filter} ms`)
  expect(Math.max(typed, add, filter)).toBeLessThan(1000)
})
