import type { Keys } from "../gen/keys.ts"

export default [
  { key: "Tab", desktop: { does: "Goes to each tile in turn", keys: ["Tab","Tab","Space"], sends: ["take 1"] } },
  { key: "Enter", desktop: { does: "Picks the tile it is on, as Space does", keys: ["Tab","Enter"], sends: ["take 0"] } },
] satisfies Keys
