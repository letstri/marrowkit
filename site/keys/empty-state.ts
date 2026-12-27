import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    desktop: { does: "Goes to its button", keys: ["Tab","Enter"], sends: ["press"] },
    web: { does: "Goes to its button", run: async (stage, { tab }) => {
      await tab()
      await expect(stage.getByRole("button", { name: "Add one" })).toBeFocused()
    } },
  },
] satisfies Keys
