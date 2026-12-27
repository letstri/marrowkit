import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    desktop: { does: "Goes to the next button, past a disabled one", keys: ["Tab","Tab","Enter"], sends: ["press"] },
    web: { does: "Goes to the next button, past a disabled one", run: async (stage, { tab }) => {
      await tab(5)
      await expect(stage.getByRole("button", { name: "Small" })).toBeFocused()
      await tab()
      await expect(stage.locator(":focus")).toHaveCount(0)
    } },
  },
  {
    key: "Enter",
    desktop: { does: "Presses it", keys: ["Tab","Enter"], sends: ["press"] },
    web: { does: "Presses it", run: async (stage, { press, tab }) => {
      const button = stage.getByRole("button", { name: "Primary" })
      await button.evaluate((b) => b.addEventListener("click", () => b.setAttribute("data-pressed", "")))
      await tab()
      await press("Enter")
      await expect(button).toHaveAttribute("data-pressed")
    } },
  },
  {
    key: "Space",
    desktop: { does: "Presses it", keys: ["Tab","Space"], sends: ["press"] },
    web: { does: "Presses it", run: async (stage, { press, tab }) => {
      const button = stage.getByRole("button", { name: "Primary" })
      await button.evaluate((b) => b.addEventListener("click", () => b.setAttribute("data-pressed", "")))
      await tab()
      await press("Space")
      await expect(button).toHaveAttribute("data-pressed")
    } },
  },
] satisfies Keys
