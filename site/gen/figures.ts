import { read } from "./files.ts"
import { drawn } from "./desk.ts"

// Every number a page prints, counted as the site is built.

const all: Record<string, () => string> = {
  version: () => /VERSION: str = "([^"]+)"/.exec(read("all/marrowkit.blood"))![1],
  blood: () => /toolchain: "([^"]+)"/.exec(read("workspace.blood"))![1],
  // What Blood builds for, and so the oldest a finished app opens on: proof/install.ts holds the app it makes to it.
  macos: () => /DEFAULT_MIN_MACOS: str = "(\d+)\.0"/.exec(read("marrow/build.blood"))![1],
  components: () => String(read("site/desk/shown.blood").match(/^priv fn show_/gm)!.length),
  states: () => String(drawn().states.length),
}

export function figure(name: string): string {
  if (!all[name]) throw new Error(`there is no figure ${name}: gen/figures.ts has ${Object.keys(all).join(", ")}`)
  return all[name]()
}