import type { Keys } from "../gen/keys.ts"

export default [
  { key: "Tab", desktop: { does: "Goes to each row in turn, past one that cannot be taken", keys: ["Tab","Tab","Space"], sends: ["take 1"] } },
  { key: "Enter", desktop: { does: "Takes the row it is on, as Space does", keys: ["Tab","Enter"], sends: ["take 0"] } },
] satisfies Keys
