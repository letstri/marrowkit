import type { Keys } from "../gen/keys.ts"

export default [
  { key: "Tab", desktop: { does: "Goes to each tab, its close button and each divider in turn", keys: ["Tab","Tab","Space"], sends: ["dock"] } },
  { key: "Enter", desktop: { does: "Shows the tab it is on, as Space does", keys: ["Tab","Enter"], sends: ["dock"] } },
  { key: "Right", desktop: { does: "On a divider, moves it along; Left moves it back, and Shift moves it further", keys: ["Tab","Tab","Tab","Tab","Tab","Tab","Tab","Right"], sends: ["dock"] } },
] satisfies Keys
