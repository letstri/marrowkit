import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    desktop: { does: "Goes to each checkbox in turn, past a disabled one", keys: ["Tab","Tab","Space"], sends: ["press"] },
    web: { does: "Goes to each checkbox in turn, past a disabled one", run: async (stage, { tab }) => {
      await tab(3)
      await expect(stage.getByRole("checkbox", { name: "Some" })).toBeFocused()
      await tab()
      await expect(stage.locator(":focus")).toHaveCount(0)
    } },
  },
  {
    key: "Space",
    desktop: { does: "Checks or unchecks it", keys: ["Tab","Space"], sends: ["press"] },
    web: { does: "Checks or unchecks it", run: async (stage, { press, tab }) => {
      await tab()
      await press("Space")
      await expect(stage.getByRole("checkbox", { name: "Checked", exact: true })).not.toBeChecked()
    } },
  },
] satisfies Keys
