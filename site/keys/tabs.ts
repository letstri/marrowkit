import { expect } from "@playwright/test"
import type { Keys } from "../gen/keys.ts"

export default [
  {
    key: "Tab",
    desktop: { does: "Goes to each tab and its close button in turn", keys: ["Tab","Tab","Space"], sends: ["close"] },
    web: { does: "Goes to the tab picked, and then out of the row of tabs", run: async (stage, { tab }) => {
      await tab()
      await expect(stage.getByRole("tab", { name: "Overview" })).toBeFocused()
      await tab()
      await expect(stage.locator("[role=tab]:focus")).toHaveCount(0)
    } },
  },
  {
    key: "Right",
    web: { does: "Goes to the next tab; one that is off is met but not picked", run: async (stage, { press, tab }) => {
      await tab()
      await press("ArrowRight")
      await press("ArrowRight")
      await press("ArrowRight")
      await expect(stage.getByRole("tab", { name: "Settings" })).toBeFocused()
    } },
  },
  {
    key: "Enter",
    desktop: { does: "Shows the tab the keyboard is on, as Space does", keys: ["Tab","Enter"], sends: ["take 0"] },
    web: { does: "Shows the tab the keyboard is on, as Space does", run: async (stage, { press, tab }) => {
      await tab()
      await press("ArrowRight")
      await press("Enter")
      await expect(stage.getByText("What happened lately.")).toBeVisible()
    } },
  },
  {
    key: "Home",
    web: { does: "Goes to the first tab", run: async (stage, { press, tab }) => {
      await tab()
      await press("ArrowRight")
      await press("Home")
      await expect(stage.getByRole("tab", { name: "Overview" })).toBeFocused()
    } },
  },
  {
    key: "End",
    web: { does: "Goes to the last tab", run: async (stage, { press, tab }) => {
      await tab()
      await press("End")
      await expect(stage.getByRole("tab", { name: "Settings" })).toBeFocused()
    } },
  },
] satisfies Keys
