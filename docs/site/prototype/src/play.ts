import { Core } from "@/marrow/core"
import data from "./gen/data.json"

// One core a page. (The real site makes one a router, so a server has one a request.)
let core: Core | null = null
export function getCore(): Core {
  if (!core) {
    core = new Core()
    core.send({ Loaded: { tasks: data.seed } })
  }
  return core
}
export const PLAY = "/play/tasks"
