import { items, type Item } from "./blood.ts"
import { read, sources, there } from "./files.ts"
import { blocks, relink } from "./markdown.ts"
import { add, dep, draws, first, OFFERED, repo, whole } from "./layers.ts"
import { h, type Block, type Page } from "./page.ts"
import { listed, reference } from "./reference.ts"

const every = new Map([...OFFERED, "marrow"].map((name) => [name, sources(name).flatMap((f) => items(f))]))

/** A type of marrow's and those its declaration names: what a person writes in ship.blood, and nothing else of marrow. */
function fields(name: string): Item[] {
  const all = every.get("marrow")!.filter((i) => i.file === "marrow/app.blood" && i.kind !== "fn"), out = [all.find((i) => i.name === name)!]
  for (const i of out) out.push(...all.filter((o) => !out.includes(o) && new RegExp(`\\b${o.name}\\b`).test(i.sig.replace(/\/\/.*$/gm, ""))))
  return out
}

/** Where a package that needs more words than its page has them. */
const document = (name: string) => `docs/${name.toUpperCase()}.md`

/** Why the command that adds a library is long. */
const LONG = "The line is long because Blood has no package registry yet: copy it. One a component brought is in the app already, and needs nothing."

/** What to take and what there is not, as a new app's AGENTS.md says it: the one text is marrow's. */
export const map = /^priv const MAP: str = r#"([\s\S]*?)"#$/m.exec(read("marrow/map.blood"))![1].trim()

/** What a package's page takes: how an app gets the package, and the way to all it has. */
export const parts: Record<string, () => Block[]> = {
  ...Object.fromEntries(OFFERED.flatMap((name) => [
    [`add ${name}`, () => [h("Add it"), { prose: `In your app's folder. ${whole(name).length > 1 ? `\`${name}\` stands on ${[...(draws(name) ? ["Blood's `ui`"] : []), ...first(name).map((n) => `\`${n}\``)].join(" and ")}, which ${whole(name).length > 2 ? "call" : "calls"} C, and Blood has the app itself allow that: so ${whole(name).length > 2 ? "they come" : "it comes"} first. A line for what the app has changes nothing. ` : ""}${whole(name).length > 1 ? LONG.replace("The line is", "The lines are").replace("copy it", "copy them") : LONG}` }, { code: whole(name).join("\n"), lang: "sh" }, { code: dep(name), lang: "blood", fold: "What that writes in package.blood" }]],
    [`adding ${name}`, () => [{ code: add(name), lang: "sh" }]],
    [`every ${name}`, () => [h("More"), { prose: `- [Reference](/packages/${name}/all): each function and type of \`${name}\`, ${every.get(name)!.length} in all.${there(document(name)) ? `\n- [Its document on GitHub](${repo}/blob/main/${document(name)}): how it is made, and what an app with a loop of its own needs of it.` : ""}` }]],
  ])),
  map: () => blocks(relink(map, "marrow/map.blood"), "marrow/map.blood", true),
  "every field": () => { const all = fields("App"); return [listed(all, [all[0]])] },
}

/** The page that says how a package is used. */
export const homeOf = (name: string) => (name === "native" ? "/system" : "/packages/" + name)

/** A page for every public item of a package, with what is written over it. */
export const lists = (pages: Page[]): Page[] => OFFERED.map((name) => {
  const { section, from, title } = pages.find((p) => p.path === homeOf(name))!
  return {
    path: `/packages/${name}/all`, title: `${name} reference`, code: name, line: "Each function and type: how it is declared and what it does.", section, from, under: true,
    blocks: [{ prose: `How to add and use it: [${title}](${homeOf(name)}).` }, ...reference(every.get(name)!)],
  }
})
