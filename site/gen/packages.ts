import { items } from "./blood.ts"
import { listed } from "./components.ts"
import { read, sources, there } from "./files.ts"
import { dep, layerOf } from "./layers.ts"
import { blocks, relink, section } from "./markdown.ts"
import { h, type Block, type Page } from "./page.ts"

/** Which layer it is, and how an app gets it. */
function how(name: string): Block[] {
  const { id, name: layer } = layerOf(name), prose = `Layer: [${layer}](/layers#${id}). An app from [Install](/install) has it already.`
  return name === "marrow" ? [{ prose: `${prose} [Add it to another](/install#start-another-way).` }] : [{ prose: `${prose} Alone, in \`deps\`:` }, { code: dep(name), lang: "blood", file: "package.blood" }]
}

/** A package's page: its README, then every public item with what is written over it. The packages are the members of the workspace that have a README of their own. */
export function packages(): Page[] {
  const table = section("README.md", "The packages")
  const names = [...read("workspace.blood").matchAll(/"(\w+)"/g)].map((m) => m[1]).filter((n) => there(`${n}/README.md`))
  return names.flatMap((name): Page[] => {
    const gives = new RegExp(`^\\| \\[${name}\\]\\([^|]*\\| ([^|]+) \\|`, "m").exec(table)?.[1]
    if (!gives) throw new Error(`README.md says nothing of ${name} under The packages`)
    const from = `${name}/README.md`
    const all = sources(name).map((f) => ({ file: f, items: items(f) })).filter((f) => f.items.length)
    const sect = layerOf(name).id === "release" ? "Build and release" : "Packages", n = all.reduce((n, f) => n + f.items.length, 0)
    return [{
      path: "/packages/" + name, title: name, line: gives[0].toUpperCase() + gives.slice(1) + ".", section: sect, from,
      blocks: [...how(name), ...blocks(relink(section(from), from), from, true), { prose: `Next: [every public item of ${name}](/packages/${name}/all), ${n} of them.` }],
    }, {
      path: `/packages/${name}/all`, title: `All of ${name}`, line: "Every public item: its declaration, and what is written over it.", section: sect, from, under: true,
      blocks: [{ prose: `How it is used: [${name}](/packages/${name}).` }, ...all.flatMap((f) => [h(f.file.split("/").at(-1)!), listed(f.items)])],
    }]
  })
}
