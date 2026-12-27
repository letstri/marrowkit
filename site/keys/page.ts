import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    web: { does: "Goes to each row's button", run: async (stage, { tab }) => {
      await tab()
      await expect(stage.getByRole("button", { name: "Open From the bank" })).toBeFocused()
    } },
  },
] satisfies Keys
