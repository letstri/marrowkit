import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Enter",
    web: { does: "Opens it from its button, the keyboard in its first field", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      await expect(stage.page().getByRole("dialog")).toBeVisible()
      await expect(stage.page().getByRole("textbox", { name: "New name" })).toBeFocused()
    } },
  },
  {
    key: "Tab",
    web: { does: "Stays inside while it is open", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      await expect(stage.page().getByRole("textbox", { name: "New name" })).toBeFocused()
      await tab(5)
      expect(await stage.page().getByRole("dialog").evaluate((d) => d.contains(document.activeElement))).toBe(true)
    } },
  },
  {
    key: "Escape",
    desktop: { does: "Closes it", keys: ["Escape"], sends: ["close"] },
    web: { does: "Closes it, the keyboard back on its button", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      await expect(stage.page().getByRole("dialog")).toBeVisible()
      await press("Escape")
      await expect(stage.getByRole("button", { name: "Rename" }).first()).toBeFocused()
    } },
  },
] satisfies Keys
