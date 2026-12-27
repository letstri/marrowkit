import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    desktop: { does: "Goes from field to field", keys: ["Tab","Tab","Space"], sends: ["text Something "] },
    web: { does: "Goes into the field, and past the button that clears it", run: async (stage, { tab }) => {
      await tab(2)
      await expect(stage.getByRole("textbox", { name: "Search" })).toBeFocused()
      await tab()
      await expect(stage.locator("input:focus")).toHaveCount(0)
    } },
  },
  {
    key: "A letter",
    desktop: { does: "Is typed", keys: ["Tab","Space"], sends: ["text  "] },
    web: { does: "Is typed", run: async (stage, { press, tab }) => {
      await tab()
      await press("a")
      await expect(stage.getByRole("textbox", { name: "New task" })).toHaveValue("a")
    } },
  },
] satisfies Keys
