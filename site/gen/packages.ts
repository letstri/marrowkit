import { items } from "./blood.ts"
import { listed } from "./components.ts"
import { read, sources, there } from "./files.ts"
import { add, dep } from "./layers.ts"
import { h, type Block, type Page } from "./page.ts"

/** The packages are the members of the workspace that have a README of their own. Each has a page in site/pages/packages, which says what it is for. */
// seal is a program of a signer's, which no app takes.
export const PACKAGES = [...read("workspace.blood").matchAll(/"(\w+)"/g)].map((m) => m[1]).filter((n) => there(`${n}/README.md`) && n !== "seal")
const every = new Map(PACKAGES.map((name) => [name, sources(name).map((f) => ({ file: f, items: items(f) })).filter((f) => f.items.length)]))

/** What a package's page takes: how an app gets the package, and the way to all it has. */
export const parts: Record<string, () => Block[]> = Object.fromEntries(PACKAGES.flatMap((name) => [
  [`add ${name}`, () => [
    h("Add it"), { prose: `Package: \`${name}\`. An app made as [Install](/install) says has it already. In another app's folder, run:` },
    { code: add(name), lang: "sh" }, { code: dep(name), lang: "blood", fold: "What that writes in package.blood" },
  ]],
  [`adding ${name}`, () => [{ code: add(name), lang: "sh" }]],
  [`every ${name}`, () => [h("Reference"), { prose: `[Everything \`${name}\` has](/packages/${name}/all): ${every.get(name)!.reduce((n, f) => n + f.items.length, 0)} public items.` }]],
]))

/** A page for every public item of a package, with what is written over it. */
export const lists = (pages: Page[]): Page[] => PACKAGES.map((name) => {
  const { title, code, section, from } = pages.find((p) => p.path === "/packages/" + name)!
  return {
    path: `/packages/${name}/all`, title: `${title}: reference`, code, line: "Each function and type: how it is declared and what it does.", section, from, under: true,
    blocks: [{ prose: `Package: \`${name}\`. How to add and use it: [${title}](/packages/${name}).` }, ...every.get(name)!.flatMap((f) => [h(f.file.split("/").at(-1)!), listed(f.items)])],
  }
})
