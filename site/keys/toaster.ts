import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  { key: "Enter", desktop: { does: "On a message's button, closes it, as Space does", keys: ["Tab","Enter"], sends: ["take 1"] } },
  {
    key: "Escape",
    web: { does: "Closes the message the keyboard is in", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      const said = stage.page().getByRole("region", { name: "Notifications" }).getByText("A moment ago")
      await expect(said).toBeVisible()
      await press("F6")
      await press("Escape")
      await expect(said).toBeHidden()
    } },
  },
  {
    key: "F6",
    web: { does: "Goes to the messages, and back", run: async (stage, { press, tab }) => {
      await tab()
      await press("Enter")
      const region = stage.page().getByRole("region", { name: "Notifications" })
      await expect(region.getByText("A moment ago")).toBeVisible()
      await press("F6")
      await expect(region.locator(":focus").or(region.and(stage.page().locator(":focus")))).toHaveCount(1)
      await press("F6")
      await expect(stage.getByRole("button", { name: "Save" })).toBeFocused()
    } },
  },
] satisfies Keys
