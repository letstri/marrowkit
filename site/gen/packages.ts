import { schema, type Rule } from "../../release/schema.ts"
import { items } from "./blood.ts"
import { read, sources, there } from "./files.ts"
import { blocks, relink } from "./markdown.ts"
import { add, dep, draws, first, OFFERED, repo, whole } from "./layers.ts"
import { h, type Block, type Page } from "./page.ts"
import { reference } from "./reference.ts"

const every = new Map(OFFERED.map((name) => [name, sources(name).flatMap((f) => items(f))]))

/** What a description quotes and the marks of a pattern, as code: a long name then breaks on a phone. */
const inCode = (text: string) => text.replace(/\["[^\]]*\]|"[^"\s]+"|https:\/\/\S+(?=[.\s])|(?<=^|\s)[*?]+(?=\s)/g, (one) => "`" + one + "`")

/** Every field of marrow.json as its schema has it, a line each, one inside another by its whole path: `dmg.width`. */
function fields(of: Rule, at = ""): string[] {
  return Object.entries(of.properties ?? {}).flatMap(([name, rule]) => {
    const list = rule.type === "array", inner = list ? rule.items! : rule, path = at + name + (list && inner.properties ? "[]" : "")
    const values = (list ? inner : rule).enum?.map((v) => `\`"${v}"\``).join(", ")
    const plain = rule.default === undefined ? "" : `, \`${JSON.stringify(rule.default)}\` when left out`
    const takes = values ?? (inner.properties ? "fields" : rule.additionalProperties ? "names, each with its value" : Array.isArray(rule.type) ? "true or false, a text, or a list" : { string: "a text", boolean: "true or false", integer: "a number" }[String(inner.type)])
    return [`- **\`${path}\`** (${of.required?.includes(name) ? "needed: " : ""}${list ? "a list of " + (takes === "a text" ? "texts" : takes) : takes}${plain}). ${inCode(rule.description!)}`, ...fields(inner, path + ".")]
  })
}

/** Where a package that needs more words than its page has them. */
const document = (name: string) => `docs/${name.toUpperCase()}.md`

/** Why the command that adds a library is long. */
const LONG = "The line is long because Blood has no package registry yet: copy it. One a component brought is in the app already, and needs nothing."

/** What to take and what there is not, as a new app's AGENTS.md says it: the one text is marrow's. */
export const map = /^priv const MAP: str = r#"([\s\S]*?)"#$/m.exec(read("marrow/map.blood"))![1].trim()

/** What makes an app to try a library in, where a reader has none: the folder is named as the page's first program is. */
const START: Record<string, string> = { async: "blood new weather", router: "blood new screens", form: "blood new join", updater: "blood new updates", hotkeys: "marrow new mail --bare", testing: "marrow new counter --bare", prim: "marrow new sizes --bare" }
const start = (name: string) => {
  const line = START[name]
  if (!line) return ""
  return ` With no app yet, \`${line}\` makes one${line.startsWith("marrow") ? " with a window ([Install](/install) brings `marrow`)" : ""}: go into its folder, \`cd ${line.split(" ")[2]}\`.`
}

/** What a package's page takes: how an app gets the package, and the way to all it has. */
export const parts: Record<string, () => Block[]> = {
  ...Object.fromEntries(OFFERED.flatMap((name) => [
    [`add ${name}`, () => [h("Add it"), { prose: `In your app's folder.${start(name)} ${whole(name).length > 1 ? `\`${name}\` stands on ${[...(draws(name) ? ["Blood's `ui`"] : []), ...first(name).map((n) => `\`${n}\``)].join(" and ")}, which ${whole(name).length > 2 ? "call" : "calls"} C, and Blood has the app itself allow that: so ${whole(name).length > 2 ? "they come" : "it comes"} first. A line for what the app has changes nothing. ` : ""}${whole(name).length > 1 ? LONG.replace("The line is", "The lines are").replace("copy it", "copy them") : LONG}` }, { code: whole(name).join("\n"), lang: "sh" }, { code: dep(name), lang: "blood", fold: "What that writes in package.blood" }]],
    [`adding ${name}`, () => [{ code: add(name), lang: "sh" }]],
    [`every ${name}`, () => [h("More"), { prose: `- [Reference](/packages/${name}/all): each function and type of \`${name}\`, ${every.get(name)!.length} in all.${there(document(name)) ? `\n- [Its document on GitHub](${repo}/blob/main/${document(name)}): how it is made, and what an app with a loop of its own needs of it.` : ""}` }]],
  ])),
  "adding prim_app": () => [{ code: add("prim_app"), lang: "sh" }],
  map: () => blocks(relink(map, "marrow/map.blood"), "marrow/map.blood", true),
  "every field": () => [{ prose: fields(schema).join("\n") }],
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
