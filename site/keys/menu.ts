import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Enter",
    web: { does: "Opens the menu on its first item, and takes the item it is on", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      await expect(stage.page().getByRole("menuitem", { name: "Edit" })).toBeFocused()
      await press("Enter")
      await expect(stage.page().getByRole("menu")).toBeHidden()
    } },
  },
  {
    key: "Down",
    desktop: { does: "Goes to the next item", keys: ["Down"], sends: ["step"] },
    web: { does: "Goes to the next item; one that is off is met but not taken", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      await press("ArrowDown")
      await press("ArrowDown")
      await press("ArrowDown")
      await expect(stage.page().getByRole("menuitem", { name: "Delete" })).toBeFocused()
    } },
  },
  {
    key: "A letter",
    web: { does: "Goes to the item that begins with it", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      await press("d")
      await expect(stage.page().getByRole("menuitem", { name: "Duplicate" })).toBeFocused()
    } },
  },
  {
    key: "Escape",
    web: { does: "Closes it, the keyboard back on its button", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      await expect(stage.page().getByRole("menu")).toBeVisible()
      await press("Escape")
      await expect(stage.getByRole("button", { name: "Note" })).toBeFocused()
    } },
  },
] satisfies Keys
