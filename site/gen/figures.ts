import { WHERE } from "./cloud.ts"
import { read } from "./files.ts"
import { drawn } from "./desk.ts"

// Every number a page prints, counted as the site is built, and a sentence that is kept in one place.

const all: Record<string, () => string> = {
  version: () => /VERSION: str = "([^"]+)"/.exec(read("all/marrowkit.blood"))![1],
  blood: () => /toolchain: "([^"]+)"/.exec(read("workspace.blood"))![1],
  components: () => String(read("site/desk/shown.blood").match(/^priv fn show_/gm)!.length),
  where: () => WHERE,
  states: () => String(drawn().states.length),
}

export function figure(name: string): string {
  if (!all[name]) throw new Error(`there is no figure ${name}: gen/figures.ts has ${Object.keys(all).join(", ")}`)
  return all[name]()
}