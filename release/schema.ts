import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { items } from "../site/gen/blood.ts"

// The schema of marrow.json, made of the Blood types that read it (marrow/app.blood): a field's name, its kind, whether it is needed, and
// the words over it. It is written into marrow/schema.blood, by which marrow itself tells a mistake, and the site serves the same.
//   node release/schema.ts            writes it
//   node release/schema.ts --check    fails where it is not what app.blood says
//
// An app names it by its address alone, whatever marrow the app pins. So once apps are out it only ever grows: a field that is taken out or means
// something else would be a schema at another address.

export const SCHEMA_URL = "https://marrowkit.com/marrow.schema.json"
const root = fileURLToPath(new URL("..", import.meta.url)), at = join(root, "marrow/schema.blood")

export type Rule = {
  description?: string; type: string | string[]; enum?: string[]; default?: unknown; items?: Rule
  properties?: Record<string, Rule>; required?: string[]; additionalProperties?: boolean | Rule
}

const types = new Map(items("marrow/app.blood", true).filter((i) => i.kind === "struct" || i.kind === "enum").map((i) => [i.name, i]))
const camel = (name: string) => name.replace(/_(\w)/g, (_, c: string) => c.toUpperCase())
const kebab = (name: string) => name.replace(/(?!^)([A-Z])/g, "-$1").toLowerCase()

/** What JSON holds for a type of Blood. */
function rule(type: string): Rule {
  const inner = (name: string) => new RegExp(`^${name}<(.+)>$`).exec(type)?.[1]
  if (type === "str") return { type: "string" }
  if (type === "bool") return { type: "boolean" }
  if (type === "u64") return { type: "integer" }
  // The one that is written by hand in app.blood.
  if (type === "Value") return { type: ["boolean", "string", "array"], items: { type: "string" } }
  const list = inner("Vec"), map = inner("Map"), option = inner("Option")
  if (list) return { type: "array", items: rule(list) }
  if (map) return { type: "object", additionalProperties: rule(map.split(", ")[1]) }
  if (option) return rule(option)
  const item = types.get(type)
  if (!item) throw new Error(`release/schema.ts knows no type ${type}`)
  if (item.kind === "enum") return { type: "string", enum: item.sig.slice(item.sig.indexOf("{") + 1, item.sig.lastIndexOf("}")).split(",").map((v) => kebab(v.trim())) }
  const properties: Record<string, Rule> = {}, required: string[] = []
  let doc: string[] = []
  for (const line of item.sig.split("\n").slice(1, -1)) {
    const words = /^ {4}\/\/\/ (.*)$/.exec(line)
    if (words) { doc.push(words[1]); continue }
    const [, renamed, name, kind, value] = /^ {4}(?:@std\.Json\(rename: "([^"]+)"\) )?(\w+): (.+?)(?: = (.+))?$/.exec(line) ?? []
    if (!name || !doc.length) throw new Error(`release/schema.ts cannot read, or finds no words over: ${type}: ${line}`)
    const own = rule(kind), json = (renamed ?? camel(name)).replace("$$", "$")
    // Where nothing at all is as good as the field left out, that is said in its words.
    const plain = value && /^("[^"]+"|\d+|true|false)$/.test(value) ? { default: JSON.parse(value) as unknown } : {}
    properties[json] = { description: doc.join(" "), ...own, ...plain }
    if (value === undefined) required.push(json)
    doc = []
  }
  return { type: "object", properties, ...(required.length && { required }), additionalProperties: false }
}

export const schema = { $schema: "http://json-schema.org/draft-07/schema#", $id: SCHEMA_URL, title: "marrow.json", description: types.get("App")!.doc, ...rule("App") }

const text = JSON.stringify(schema, null, 2)
if (text.includes('"#')) throw new Error("the schema would end the string it stands in")
const file = `namespace marrow

// Made by release/schema.ts of what app.blood says; not edited by hand.

/// Where an editor finds the schema, and what an app's marrow.json names.
priv const SCHEMA_URL: str = "${SCHEMA_URL}"

/// What a marrow.json may say.
priv const SCHEMA: str = r#"${text}"#
`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes("--check")) writeFileSync(at, file)
  else if (readFileSync(at, "utf8") !== file) { console.error('marrow/schema.blood is not what marrow/app.blood says: run "node release/schema.ts"'); process.exit(1) }
  else console.log("schema.ts: marrow/schema.blood is what app.blood says")
}
