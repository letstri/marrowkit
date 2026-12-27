import { writeFileSync } from "node:fs"
import { release } from "node:os"
import { expect, test, type Page } from "@playwright/test"

const plain = process.env.MK_GALLERY_PLAIN!

async function open(page: Page, url = "/") {
  await page.goto(url, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
}

/** A picture once the page holds still: two in a row are the same. */
async function still(page: Page, fullPage = false) {
  for (let last: Buffer | undefined; ; ) {
    const next = await page.screenshot({ fullPage, animations: "disabled" })
    if (last && next.equals(last)) return next
    last = next
  }
}

/** How many pixels of two pictures differ by more than two steps of 255, which is WebKit's own rounding
    of a gradient from one drawing to the next. */
async function unlike(page: Page, a: Buffer, b: Buffer) {
  if (a.equals(b)) return 0
  return page.evaluate(async (pictures) => {
    const [x, y] = await Promise.all(pictures.map(async (p) => {
      const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${p}`)).blob())
      const c = new OffscreenCanvas(i.width, i.height).getContext("2d")!
      c.drawImage(i, 0, 0)
      return c.getImageData(0, 0, i.width, i.height)
    }))
    if (x.width !== y.width || x.height !== y.height) return Infinity
    let n = 0
    for (let i = 0; i < x.data.length; i += 4) if ([0, 1, 2].some((k) => Math.abs(x.data[i + k] - y.data[i + k]) > 2)) n++
    return n
  }, [a.toString("base64"), b.toString("base64")])
}

const section = (page: Page, name: string) => page.getByRole("region", { name, exact: true })
const css = (page: Page, selector: string, property: string) => page.locator(selector).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), property)

const sections = ["Buttons", "Checkbox, switch and radio group", "Fields", "Progress, badges, rule and empty state", "Alerts", "Tabs", "Menu, dialog and toast", "Rows and columns", "Long words, nothing, right to left and another theme"]

test.describe("on the server", () => {
  test("the page is there without JavaScript, its picked tab filled", async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
    await page.goto("/")
    await expect(page.getByRole("heading", { name: "MarrowKit" })).toBeVisible()
    for (const s of sections) await expect(section(page, s)).toBeVisible()
    await expect(page.getByRole("link", { name: "A link" })).toHaveAttribute("href", /#edges$/)
    // The Router marks the link to where the person is; a choice kept in place is a pressed button.
    await expect(page.getByRole("link", { name: "A link" })).toHaveAttribute("aria-current", "page")
    await expect(page.getByRole("button", { name: "System" })).toHaveAttribute("aria-pressed", "true")
    await expect(page.getByRole("checkbox", { name: "Checked", exact: true }).first()).toBeChecked()
    const fill = await page.getByRole("tab", { name: "Overview" }).evaluate((e) => getComputedStyle(e, "::before").backgroundImage)
    expect(fill).toContain("conic-gradient")
  })

  test("a kept theme is there before any of the page's scripts", async ({ page }) => {
    await open(page)
    await page.getByRole("button", { name: "Dark" }).first().click()
    await page.route("**/*.js", (r) => r.abort())
    await page.goto("/", { waitUntil: "load" })
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
    expect(await css(page, "body", "background-color")).toBe("rgb(25, 25, 25)")
  })

  for (const look of ["Tailwind", "plain"])
    test(`the console is silent, ${look}`, async ({ page }) => {
      const said: string[] = []
      page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") said.push(m.text()) })
      page.on("pageerror", (e) => said.push(e.message))
      await page.addInitScript(() => localStorage.setItem("mk-theme", "dark"))
      await open(page, look === "plain" ? plain : "/")
      await page.getByRole("button", { name: "Dialog" }).click()
      await page.keyboard.press("Escape")
      await page.getByRole("button", { name: "Success" }).click()
      await expect(page.getByRole("listitem", { name: "Sent" })).toBeVisible()
      expect(said).toEqual([])
    })
})

test.describe("the keyboard", () => {
  // Safari leaves buttons and links out of Tab unless Option is held.
  const tab = (browser: string) => (browser === "webkit" ? "Alt+Tab" : "Tab")

  test("Tab reaches every control once and in order, each with its ring", async ({ page, browserName }) => {
    await open(page)
    const want = await page.evaluate(() => {
      const all = [...document.querySelectorAll<HTMLElement>("main :is(button, a[href], input, [tabindex])")].filter((e) => e.tabIndex >= 0 && !e.matches(":disabled, [aria-hidden]") && e.checkVisibility())
      all.forEach((e, i) => (e.dataset.tab = String(i)))
      return all.length
    })
    expect(want).toBeGreaterThan(40)
    const met: string[] = []
    for (let i = 0; i < want; i++) {
      await page.keyboard.press(tab(browserName))
      met.push(await page.evaluate(() => {
        const e = document.activeElement as HTMLElement
        // A field shows its caret and a stronger edge; a choice, the ring on its whole row.
        const ringed = e.matches("input") || [e, e.closest("label")].some((x) => x && getComputedStyle(x).outlineStyle !== "none")
        return ringed ? e.dataset.tab ?? "stranger: " + e.outerHTML.slice(0, 80) : "no ring: " + e.outerHTML.slice(0, 80)
      }))
    }
    expect(met).toEqual(Array.from({ length: want }, (_, i) => String(i)))
  })

  test("a press leaves no ring", async ({ page }) => {
    await open(page)
    await page.getByRole("button", { name: "Primary" }).first().click()
    expect(await css(page, "main [data-variant=primary]", "outline-style")).toBe("none")
    const choice = page.locator("label", { hasText: "Unchecked" }).first()
    await choice.click()
    expect(await choice.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("none")
  })

  test("Space and Enter press, once while the work runs", async ({ page }) => {
    await open(page)
    const primary = section(page, "Buttons").getByRole("button", { name: "Primary" }).first()
    await primary.focus()
    await page.keyboard.press("Enter")
    await page.keyboard.press("Space")
    await expect(page.getByLabel("Presses")).toHaveText("2")
    const slow = page.getByRole("button", { name: "Save slowly" })
    await slow.focus()
    await page.keyboard.press("Enter")
    await expect(slow).toHaveAttribute("aria-busy", "true")
    await expect(slow.locator(".spinner")).toBeVisible()
    await expect(slow).toBeFocused()
    await expect(slow).not.toHaveAttribute("aria-busy", "true")
    await page.getByRole("checkbox", { name: "Unchecked", exact: true }).press("Space")
    await expect(page.getByRole("checkbox", { name: "Unchecked", exact: true })).toBeChecked()
    await page.getByRole("switch", { name: "Off", exact: true }).press("Space")
    await expect(page.getByRole("switch", { name: "Off", exact: true })).toBeChecked()
  })

  test("arrows move in radios and tabs, and a tab that is off is met but not picked", async ({ page }) => {
    await open(page)
    await page.getByRole("radio", { name: "Medium", exact: true }).press("ArrowDown")
    await expect(page.getByRole("radio", { name: "Large" })).toBeChecked()
    await expect(page.getByRole("radio", { name: "Large" })).toBeFocused()
    await page.getByRole("tab", { name: "Activity" }).click()
    await expect(page.getByText("What happened lately.")).toBeVisible()
    await page.keyboard.press("ArrowRight")
    await expect(page.getByRole("tab", { name: "Billing" })).toBeFocused()
    await expect(page.getByRole("tab", { name: "Billing" })).toHaveAttribute("aria-selected", "false")
    await page.keyboard.press("ArrowRight")
    await expect(page.getByRole("tab", { name: "Settings" })).toBeFocused()
    await page.keyboard.press("Home")
    await expect(page.getByRole("tab", { name: "Overview" })).toBeFocused()
  })

  test("a menu opens at once, takes a letter, acts, and gives the keyboard back", async ({ page }) => {
    await open(page)
    const button = page.getByRole("button", { name: "Menu", exact: true })
    await button.press("Enter")
    const menu = page.getByRole("menu", { name: "Menu" })
    await expect(menu).toBeVisible()
    expect(await menu.evaluate((e) => [getComputedStyle(e).transitionProperty, getComputedStyle(e).opacity])).toEqual(["none", "1"])
    await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused()
    await page.keyboard.press("e")
    await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(menu).toBeHidden()
    await expect(button).toBeFocused()
    await page.keyboard.press("Enter")
    await page.keyboard.press("Enter")
    await expect(page.getByLabel("Last")).toHaveText("Edit")
    await page.getByLabel("Right-click here").click({ button: "right" })
    await page.getByRole("menuitem", { name: "Paste" }).click()
    await expect(page.getByLabel("Last")).toHaveText("Paste")
  })

  test("a dialog holds the keyboard; Escape closes it and gives it back", async ({ page, browserName }) => {
    await open(page)
    const button = page.getByRole("button", { name: "Dialog" })
    await button.press("Enter")
    const dialog = page.getByRole("dialog", { name: "Rename the note" })
    await expect(dialog).toHaveAccessibleDescription("Its links keep working.")
    await expect(page.getByRole("textbox", { name: "New name" })).toBeFocused()
    for (let i = 0; i < 5; i++) await page.keyboard.press(tab(browserName))
    expect(await dialog.evaluate((e) => e.contains(document.activeElement))).toBe(true)
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(button).toBeFocused()
  })

  test("a question lands on no, and answers", async ({ page }) => {
    await open(page)
    const button = page.getByRole("button", { name: "Ask first" })
    await button.press("Enter")
    const ask = page.getByRole("alertdialog", { name: "Delete the note?" })
    await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused()
    expect(await ask.evaluate((e) => getComputedStyle(e).transitionProperty)).toBe("none")
    await page.keyboard.press("Enter")
    await expect(page.getByLabel("Last")).toHaveText("kept")
    await expect(button).toBeFocused()
    await button.click()
    await page.getByRole("button", { name: "Delete", exact: true }).click()
    await expect(page.getByLabel("Last")).toHaveText("deleted")
  })

  test("Page Down and End scroll the page from a control", async ({ page }) => {
    await open(page)
    const top = () => page.evaluate(() => scrollY)
    await page.getByRole("button", { name: "Primary" }).first().focus()
    await page.keyboard.press("PageDown")
    await expect.poll(top).toBeGreaterThan(300)
    await page.keyboard.press("End")
    await expect.poll(() => page.evaluate(() => Math.abs(Math.round(scrollY + innerHeight - document.documentElement.scrollHeight)))).toBe(0)
    // Where an app sends the keyboard as it opens a screen: the title, with no ring, and Tab goes on from it.
    await page.getByRole("heading", { name: "MarrowKit" }).focus()
    await expect(page.getByRole("heading", { name: "MarrowKit" })).toBeFocused()
    await expect(page.getByRole("heading", { name: "MarrowKit" })).toHaveCSS("outline-style", "none")
  })

  test("Enter in a field is the field's, but not while a word is composed", async ({ page }) => {
    await open(page)
    const field = page.getByRole("textbox", { name: "New item" })
    await field.fill("milk")
    await field.evaluate((e) => void e.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true })))
    await expect(page.getByLabel("Items")).toHaveText("")
    await field.press("Enter")
    await expect(page.getByLabel("Items")).toHaveText("milk")
    await expect(field).toHaveValue("")
    await page.getByRole("button", { name: "Clear" }).click()
    await expect(page.getByRole("textbox", { name: "Search" })).toHaveValue("")
    await expect(page.getByRole("textbox", { name: "Search" })).toBeFocused()
  })
})

test.describe("a screen", () => {
  test("another screen takes the keyboard on its title; a filter is not another screen", async ({ page, browserName }) => {
    await open(page, "/list")
    await expect(page.locator("body")).toBeFocused()
    const open_ = page.getByRole("link", { name: "Open milk" })
    await page.getByRole("link", { name: "Done" }).press("Enter")
    await expect(page).toHaveURL(/\/list\/done$/)
    await expect(page.getByRole("link", { name: "Done" })).toBeFocused()
    await open_.press("Enter")
    await expect(page.getByRole("heading", { name: "milk" })).toBeFocused()
    await expect(page.getByRole("heading", { name: "milk" })).toHaveCSS("outline-style", "none")
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab")
    await expect(page.getByRole("link", { name: "Next: bread" })).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("heading", { name: "bread" })).toBeFocused()
    await page.goBack()
    await expect(page.getByRole("heading", { name: "milk" })).toBeFocused()
  })

  test("the one chosen is heard, the list is a list, the column is 480 px in the middle", async ({ page }) => {
    await open(page, "/list")
    const current = () => page.locator("[aria-current]").allInnerTexts()
    expect(await current()).toEqual(["All"])
    await page.getByRole("link", { name: "Open", exact: true }).click()
    await expect.poll(current).toEqual(["Open"])
    await expect(page.locator("[data-chosen]")).toHaveText("Open")
    await expect(page.getByRole("main")).toMatchAriaSnapshot({ name: "screen.aria.yml" })
    const box = (await page.getByRole("list", { name: "Groceries" }).boundingBox())!
    expect([box.x, box.width]).toEqual([400, 480])
    // With no name of its own a field goes by its placeholder.
    await expect(page.getByRole("textbox", { name: "What is missing?" })).toBeVisible()
    await page.setViewportSize({ width: 320, height: 640 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
})

test.describe("what a screen reader hears", () => {
  for (const name of sections)
    test(`the section ${name}`, async ({ page }) => {
      await open(page)
      await expect(section(page, name)).toMatchAriaSnapshot({ name: `${name.split(/[, ]/)[0].toLowerCase()}.aria.yml` })
    })

  test("a field is named by its label and described by its hint or its error", async ({ page }) => {
    await open(page)
    await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveAccessibleDescription("As on your card")
    const city = page.getByRole("textbox", { name: "City" })
    await expect(city).toHaveAttribute("aria-invalid", "true")
    await expect(city).toHaveAccessibleDescription(/A city is needed/)
  })

  test("a toast is said, stays while the pointer is on it, and acts", async ({ page }) => {
    await open(page)
    await page.getByRole("button", { name: "Toast" }).click()
    await page.getByRole("button", { name: "Error" }).click()
    const region = page.getByRole("region", { name: "Notifications" })
    await expect(region.getByRole("listitem")).toHaveCount(2)
    await expect(page.locator("[aria-live]").filter({ hasText: "Not sent" }).first()).toBeAttached()
    const [newest, older] = await Promise.all(["Not sent", "Saved"].map((t) => region.getByText(t).boundingBox()))
    expect(newest!.y).toBeGreaterThan(older!.y)
    await region.getByRole("button", { name: "Retry" }).click()
    await expect(page.getByLabel("Last")).toHaveText("retried")
    await expect(region.getByRole("listitem")).toHaveCount(1)
    await region.getByRole("button", { name: "Dismiss" }).click()
    await expect(region.getByRole("listitem")).toHaveCount(0)
  })
})

// A system draws type and gradients its own way, and changes it from one version to the next, so the
// committed pictures hold where they were taken: macOS 27, whose kernel has the same number.
const drawnOn = "darwin 27"
const system = `${process.platform} ${release().split(".")[0]}`

test.describe("the look", () => {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`the page, ${colorScheme}`, async ({ page, browserName }) => {
      await page.emulateMedia({ colorScheme })
      await open(page)
      const same = expect(page).toHaveScreenshot(`gallery-${colorScheme}.png`, { fullPage: true })
      if (system === drawnOn) return same
      // Elsewhere the difference is said, and its pictures are left in test-results, but it fails nothing.
      await same.catch(() => console.log(`skip: the committed picture of the gallery, ${colorScheme}, in ${browserName}: it was taken on ${drawnOn}, and ${system} draws it otherwise`))
    })

    test(`the same with Tailwind and without, ${colorScheme}`, async ({ page }) => {
      test.slow()
      await page.emulateMedia({ colorScheme })
      const shots = async (url: string) => {
        await open(page, url)
        const all = [await still(page, true)]
        // Placed by hand: how far a browser scrolls to a control it focuses is its own.
        await section(page, "Menu, dialog and toast").evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 200))
        await page.getByRole("button", { name: "Menu", exact: true }).press("Enter")
        await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused()
        all.push(await still(page))
        await page.keyboard.press("Escape")
        await page.getByRole("button", { name: "Ask first" }).press("Enter")
        await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused()
        all.push(await still(page))
        await page.keyboard.press("Escape")
        await expect(page.getByLabel("Last")).toHaveText("kept")
        await page.getByRole("button", { name: "Error" }).press("Enter")
        await expect(page.getByRole("listitem", { name: "Not sent" })).toHaveCSS("opacity", "1")
        all.push(await still(page))
        return all
      }
      const tailwind = await shots("/")
      const other = await shots(plain)
      for (const [i, s] of tailwind.entries()) {
        const n = await unlike(page, s, other[i])
        if (n > 0) for (const [look, picture] of [["tailwind", s], ["plain", other[i]]] as const) writeFileSync(test.info().outputPath(`${i}-${look}.png`), picture)
        expect(n, `pixels unlike in picture ${i}`).toBe(0)
      }
    })
  }

  test("every box is painted in the inks its look sets", async ({ page }) => {
    for (const url of ["/", plain]) {
      await open(page, url)
      const wrong = await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement("i"))
        const ink = (e: Element, name: string) => {
          probe.style.color = getComputedStyle(e).getPropertyValue(name)
          return getComputedStyle(probe).color
        }
        const boxes = [...document.querySelectorAll("main .notch")]
        const bad = boxes.filter((e) => ink(e, "--mk-fill") !== getComputedStyle(e, "::before").backgroundColor || ink(e, "--mk-edge") !== getComputedStyle(e, "::after").backgroundColor)
        return boxes.length < 40 ? ["too few boxes"] : bad.map((e) => e.outerHTML.slice(0, 120))
      })
      expect(wrong).toEqual([])
    }
    const inks = (name: string) => page.getByRole("button", { name }).first().evaluate((e) => [getComputedStyle(e, "::before").backgroundColor, getComputedStyle(e, "::after").backgroundColor])
    const clear = "rgba(0, 0, 0, 0)"
    expect(await inks("Primary")).toEqual([expect.not.stringMatching(clear), clear])
    expect(await inks("Outline")).toEqual([clear, expect.not.stringMatching(clear)])
    expect(await inks("Ghost")).toEqual([clear, clear])
  })

  test("a link drawn as a primary button has the button's ink", async ({ page }) => {
    for (const url of ["/", plain])
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme })
        await open(page, url)
        const [button, link] = await page.evaluate(() => {
          const b = document.querySelector("main button[data-variant=primary]")!
          const a = [...document.querySelectorAll("main a")].find((e) => e.textContent === "A link")!
          a.className = b.className
          return [b, a].map((e) => getComputedStyle(e).color)
        })
        expect(link).toBe(button)
      }
  })

  test("an outline button shows the page through it", async ({ page }) => {
    await open(page)
    // The paper, and the button's inside beside its label.
    const shot = async (x: number, y: number) => (await page.screenshot({ clip: { x, y, width: 1, height: 1 } })).toString("base64")
    const box = (await page.getByRole("button", { name: "Outline" }).first().boundingBox())!
    expect(await shot(Math.round(box.x) + 4, Math.round(box.y) + 4)).toBe(await shot(4, 4))
  })
})

test.describe("beside an app's own styles", () => {
  test("nothing outside the kit is touched, and the app's class wins", async ({ page }) => {
    const bare = () => page.evaluate(() => ["button", "h2", "ul", "input", "a"].map((tag) => {
      const e = document.createElement(tag)
      const host = document.createElement("div")
      host.style.cssText = "all: initial; display: block"
      host.append(e)
      document.body.append(host)
      const s = getComputedStyle(e)
      const seen = [tag, ...["borderTopWidth", "borderTopStyle", "paddingLeft", "marginTop", "boxSizing", "backgroundColor", "listStyleType", "appearance", "fontSize", "outlineStyle"].map((p) => s[p as "color"])]
      host.remove()
      return seen.join(" ")
    }))
    await page.goto("about:blank")
    await page.setContent("<!doctype html>")
    const untouched = await bare()
    await open(page, plain)
    expect(await bare()).toEqual(untouched)
    await page.addStyleTag({ content: ".tall { height: 40px }" })
    const button = section(page, "Buttons").getByRole("button", { name: "Primary" }).first()
    expect((await button.boundingBox())!.height).toBe(28)
    await button.evaluate((e) => e.classList.add("tall"))
    expect((await button.boundingBox())!.height).toBe(40)
  })
})

test.describe("what the person asked of the system", () => {
  test("the theme: the system's, the page's, a part's", async ({ page }) => {
    const paper = () => css(page, "body", "background-color")
    const [light, dark] = ["rgb(248, 248, 246)", "rgb(25, 25, 25)"]
    await page.emulateMedia({ colorScheme: "dark" })
    await open(page)
    expect(await paper()).toBe(dark)
    await page.emulateMedia({ colorScheme: "light" })
    expect(await paper()).toBe(light)
    await page.getByRole("button", { name: "Dark" }).first().click()
    expect(await paper()).toBe(dark)
    expect(await css(page, ".patch[data-theme=light]", "background-color")).toBe(light)
    expect(await css(page, ".patch[data-theme=light]", "color-scheme")).toBe("light")
  })

  test("Reduce Motion keeps the fade and drops what travels", async ({ page }) => {
    await open(page)
    const thumb = "[data-slot=switch-thumb]"
    expect(await css(page, thumb, "transition-duration")).toBe("0.1s")
    await page.emulateMedia({ reducedMotion: "reduce" })
    expect(await css(page, thumb, "transition-duration")).toBe("0s")
    expect(parseFloat(await css(page, "html", "--mk-rise"))).toBe(0)
    await page.getByRole("button", { name: "Menu", exact: true }).click()
    expect(await page.getByRole("menu").evaluate((e) => getComputedStyle(e).transitionDuration)).toBe("0.16s")
    expect(await css(page, "[data-indeterminate] .mk > *, [data-slot=progress-indicator][data-indeterminate]", "animation-name")).toBe("none")
  })

  test("forced colours outline every control and mark a checked box", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari has no forced colours")
    await page.emulateMedia({ forcedColors: "active" })
    await open(page)
    const bare = await page.evaluate(() => [...document.querySelectorAll("main :is([data-slot=button], [data-slot=checkbox], [data-slot=switch], [data-slot=radio], [data-slot=input-group], [data-slot=tabs-tab])")]
      .filter((e) => getComputedStyle(e).borderTopStyle !== "solid" || getComputedStyle(e).borderTopWidth === "0px").map((e) => e.outerHTML.slice(0, 80)))
    expect(bare).toEqual([])
    const seen = (e: Element) => { const s = getComputedStyle(e); return [s.backgroundColor, e.getBoundingClientRect().width > 0, getComputedStyle(document.body).backgroundColor] }
    for (const mark of [page.getByRole("checkbox", { name: "Checked", exact: true }).first().locator("span"), page.getByRole("switch", { name: "On", exact: true }).locator("span"), page.getByRole("radio", { name: "Medium", exact: true }).locator("span")]) {
      const [ink, wide, paper] = await mark.first().evaluate(seen)
      expect(wide).toBe(true)
      expect(ink).not.toBe(paper)
    }
    const box = page.getByRole("checkbox", { name: "Checked", exact: true }).first()
    const checked = await box.screenshot()
    await box.click()
    await page.mouse.move(0, 0)
    expect((await box.screenshot()).equals(checked)).toBe(false)
  })

  test("at 400% nothing runs off the side", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await open(page)
    // A long word in a row gives way to the button after it.
    await page.locator("li label > span").first().evaluate((e) => (e.textContent = "Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbau"))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await page.getByRole("button", { name: "Dialog" }).click()
    const box = (await page.getByRole("dialog").boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(320)
  })

  test("right to left, the mark leads and the bar fills from the right", async ({ page }) => {
    await open(page)
    const rtl = page.locator("[dir=rtl]")
    const row = (await rtl.locator("label").first().boundingBox())!
    const box = (await rtl.getByRole("checkbox").boundingBox())!
    expect(box.x + box.width / 2).toBeGreaterThan(row.x + row.width / 2)
    const track = (await rtl.locator("[data-slot=progress-track]").boundingBox())!
    const bar = (await rtl.locator("[data-slot=progress-indicator]").boundingBox())!
    expect(Math.round(bar.x + bar.width)).toBe(Math.round(track.x + track.width))
    const knob = (await rtl.locator("[data-slot=switch-thumb]").boundingBox())!
    const rail = (await rtl.getByRole("switch").boundingBox())!
    expect(knob.x - rail.x).toBeLessThan(rail.width / 2)
  })

  test("a finger gets room", async ({ browser, browserName }) => {
    test.skip(browserName === "firefox", "Playwright has no touch screen for Firefox")
    const page = await (await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } })).newPage()
    await open(page)
    const small = await page.evaluate(() => [...document.querySelectorAll("main :is([data-slot=button], label:has(button), [data-slot=input-group], [data-slot=tabs-tab], [data-slot=input-clear])")]
      .filter((e) => e.checkVisibility()).filter((e) => { const b = e.getBoundingClientRect(); return b.width < 36 || b.height < 36 }).map((e) => e.outerHTML.slice(0, 100)))
    expect(small).toEqual([])
  })
})
