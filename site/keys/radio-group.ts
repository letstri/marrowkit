import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    web: { does: "Goes to the choice picked, and then out of the group", run: async (stage, { tab }) => {
      await tab()
      await expect(stage.getByRole("radio", { name: "Medium" })).toBeFocused()
      await tab()
      await expect(stage.locator(":focus")).toHaveCount(0)
    } },
  },
  {
    key: "Down",
    desktop: { does: "Picks the next, round from the last to the first", keys: ["Tab","Down"], sends: ["take 1"] },
    web: { does: "Picks the next, round from the last to the first", run: async (stage, { press, tab }) => {
      await tab()
      await press("ArrowDown")
      await expect(stage.getByRole("radio", { name: "Large" })).toBeChecked()
      await press("ArrowDown")
      await expect(stage.getByRole("radio", { name: "Small" })).toBeChecked()
    } },
  },
  {
    key: "Up",
    desktop: { does: "Picks the one before, round from the first to the last", keys: ["Tab","Up"], sends: ["take 2"] },
    web: { does: "Picks the one before", run: async (stage, { press, tab }) => {
      await tab()
      await press("ArrowUp")
      await expect(stage.getByRole("radio", { name: "Small" })).toBeChecked()
    } },
  },
] satisfies Keys
