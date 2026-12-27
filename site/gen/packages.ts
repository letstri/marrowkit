import { items } from "./blood.ts"
import { item } from "./components.ts"
import { read, sources, there } from "./files.ts"
import { blocks, relink, section } from "./markdown.ts"
import { h, type Page } from "./page.ts"

/** A package's page: its README, then every public item with what is written over it. The packages are the members of the workspace that have a README of their own. */
export function packages(): Page[] {
  const table = section("README.md", "The packages")
  const names = [...read("workspace.blood").matchAll(/"(\w+)"/g)].map((m) => m[1]).filter((n) => there(`${n}/README.md`))
  return names.map((name) => {
    const gives = new RegExp(`^\\| \\[${name}\\]\\([^|]*\\| ([^|]+) \\|`, "m").exec(table)?.[1]
    if (!gives) throw new Error(`README.md says nothing of ${name} under The packages`)
    const from = `${name}/README.md`
    return {
      path: "/packages/" + name, title: name, line: gives[0].toUpperCase() + gives.slice(1) + ".", section: "Packages", from,
      blocks: [...blocks(relink(section(from), from), from, true), h("Every public item"), ...sources(name).flatMap((f) => items(f)).flatMap(item)],
    }
  })
}
