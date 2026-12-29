import { items } from "./blood.ts"
import { listed } from "./components.ts"
import { read, sources, there } from "./files.ts"
import { dep } from "./layers.ts"
import { h, type Block, type Page } from "./page.ts"

/** The packages are the members of the workspace that have a README of their own. Each has a page in site/pages/packages, which says what it is for. */
// seal is a program of a signer's, which no app takes.
export const PACKAGES = [...read("workspace.blood").matchAll(/"(\w+)"/g)].map((m) => m[1]).filter((n) => there(`${n}/README.md`) && n !== "seal")
const every = new Map(PACKAGES.map((name) => [name, sources(name).map((f) => ({ file: f, items: items(f) })).filter((f) => f.items.length)]))

/** What a package's page takes: how an app gets the package alone, and the way to all it has. */
export const parts: Record<string, () => Block[]> = Object.fromEntries(PACKAGES.flatMap((name) => [
  [`alone ${name}`, () => [h("Take it alone"), { prose: "An app from [Install](/install) has it already. Another needs this in `deps`:" }, { code: dep(name), lang: "blood", file: "package.blood" }]],
  [`every ${name}`, () => [{ prose: `[Everything in \`${name}\`](/packages/${name}/all): ${every.get(name)!.reduce((n, f) => n + f.items.length, 0)} public items.` }]],
]))

/** A page for every public item of a package, with what is written over it. */
export const lists = (pages: Page[]): Page[] => PACKAGES.map((name) => {
  const { title, code, section, from } = pages.find((p) => p.path === "/packages/" + name)!
  return {
    path: `/packages/${name}/all`, title: `${title}: everything in it`, code, line: "Every public item: its declaration, and what is written over it.", section, from, under: true,
    blocks: [{ prose: `How it is used: [${title}](/packages/${name}).` }, ...every.get(name)!.flatMap((f) => [h(f.file.split("/").at(-1)!), listed(f.items)])],
  }
})
