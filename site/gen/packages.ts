import { items } from "./blood.ts"
import { item } from "./components.ts"
import { files, read, there } from "./files.ts"
import { blocks, relink, section } from "./markdown.ts"
import { h, type Page } from "./page.ts"

/** The packages of the desktop: the members of the workspace there that have a README. */
export const names = [...read("workspace.blood").matchAll(/"desktop\/(\w+)"/g)].map((m) => m[1]).filter((n) => there(`desktop/${n}/README.md`))

/** A package's page: its README, then every public item with what is written over it. */
export function packages(): Page[] {
  const table = section("desktop/README.md", "The packages")
  return names.map((name) => {
    const gives = new RegExp(`^\\| \\[${name}\\]\\([^|]*\\| ([^|]+) \\|`, "m").exec(table)?.[1]
    if (!gives) throw new Error(`desktop/README.md says nothing of ${name} under The packages`)
    const from = `desktop/${name}/README.md`
    const all = files("desktop/" + name).filter((f) => f.endsWith(".blood") && !/_tests\.blood$|package\.blood$/.test(f)).flatMap((f) => items(f))
    return {
      path: "/packages/" + name, title: name, line: gives[0].toUpperCase() + gives.slice(1) + ".", section: "Packages", from,
      blocks: [...blocks(relink(section(from), from), from, true), h("Every public item"), ...all.flatMap(item)],
    }
  })
}
