import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    desktop: { does: "Goes to each switch in turn, past a disabled one", keys: ["Tab","Tab","Space"], sends: ["press"] },
    web: { does: "Goes to each switch in turn, past a disabled one", run: async (stage, { tab }) => {
      await tab(2)
      await expect(stage.getByRole("switch", { name: "Off" })).toBeFocused()
      await tab()
      await expect(stage.locator(":focus")).toHaveCount(0)
    } },
  },
  {
    key: "Space",
    desktop: { does: "Turns it on or off", keys: ["Tab","Space"], sends: ["press"] },
    web: { does: "Turns it on or off", run: async (stage, { press, tab }) => {
      await tab()
      await press("Space")
      await expect(stage.getByRole("switch", { name: "On" })).not.toBeChecked()
    } },
  },
] satisfies Keys
