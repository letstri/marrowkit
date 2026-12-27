import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    desktop: { does: "Goes into the field", keys: ["Tab","Tab","Space"], sends: ["text  "] },
    web: { does: "Goes into the field, which says its hint or its error", run: async (stage, { tab }) => {
      await tab(2)
      const city = stage.getByRole("textbox", { name: "City" })
      await expect(city).toBeFocused()
      await expect(city).toHaveAccessibleDescription(/A city is needed/)
    } },
  },
] satisfies Keys
