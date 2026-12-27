import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    web: { does: "Goes through what is in it, in the order it reads", run: async (stage, { tab }) => {
      await tab()
      await expect(stage.getByRole("checkbox", { name: "Milk" })).toBeFocused()
      await tab()
      await expect(stage.getByRole("button", { name: "Open Milk" })).toBeFocused()
    } },
  },
] satisfies Keys
