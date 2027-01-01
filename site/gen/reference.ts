import type { Item } from "./blood.ts"
import { distinct, slug, type Block, type Listed } from "./page.ts"
import { rest, taken } from "./props.ts"

/** What a comment says first, without what it has in brackets. */
export const first = (text: string) => /^[\s\S]*?[.:](?=\s|$)/.exec(text.replace(/\s\([^)]*\)/g, ""))?.[0].replace(/\s+/g, " ").replace(/:$/, ".").replaceAll("`", "")

const type = (i: Item) => ["struct", "enum", "trait", "type"].includes(i.kind)
/** The type a method is of. */
const of = (i: Item) => (i.kind === "fn" && i.name.includes(".") ? i.name.split(".")[0] : undefined)

/** Public items, shut: each its name and what it is in a sentence, and inside its declaration and all that is written over it. Those
    of `open` are open. A type's methods stand under it. Constants that stand line under line are one, with the comment over the first; what has none over it is named at the end. */
export function listed(all: Item[], open: Item[] = []): Extract<Block, { items: unknown }> {
  const types = new Set(all.filter((i) => type(i) && i.doc).map((t) => t.name)), found = new Map<Item, Listed>(), also: Item[] = [], over = new Map<string, Listed>()
  for (const i of all.toSorted((a, b) => a.file.localeCompare(b.file) || a.line - b.line)) {
    const at = (line: number) => `${i.file}:${line}`, one = { id: slug(i.name), name: i.name }, next = i.line + i.sig.split("\n").length
    const run = i.kind === "const" && !i.doc ? over.get(at(i.line)) : undefined
    if (run) { run.names.push(one); run.code += "\n" + i.sig }
    const own = run ?? (i.doc ? { names: [one], line: first(i.doc + "\n") ?? i.doc.split("\n")[0], code: i.sig, file: i.file, doc: i.kind === "fn" ? rest(i.doc) : i.doc, ...(taken(i) && { takes: taken(i) }), ...(open.includes(i) && { open: true as const }), ...(types.has(of(i)!) && { part: true as const }) } : undefined)
    if (own && !run) found.set(i, own)
    if (!own) also.push(i)
    else if (i.kind === "const") over.set(at(next), own)
  }
  const nested = all.filter((i) => !types.has(of(i)!)).flatMap((i) => (type(i) && types.has(i.name) ? [i, ...all.filter((m) => of(m) === i.name)] : [i]))
  return { items: nested.flatMap((i) => found.get(i) ?? []), also: also.map((i) => ({ id: slug(i.name), name: i.name })) }
}

/** All a package has, and at its top each name, which leads to it: types with their methods under them, then functions, then constants. */
export function reference(all: Item[]): Block[] {
  const named = all.toSorted((a, b) => a.name.localeCompare(b.name)), types = named.filter(type)
  const rest = named.filter((i) => !type(i) && !types.some((t) => t.name === of(i))), fns = rest.filter((i) => i.kind === "fn")
  const block = listed([...types, ...all.filter((i) => types.some((t) => t.name === of(i))), ...fns, ...rest.filter((i) => i.kind !== "fn")])
  distinct([block])
  const kind = (name: string) => (types.some((t) => t.name === name) ? "Types" : fns.some((f) => f.name === name) ? "Functions" : "Constants")
  const groups = Map.groupBy(block.items.filter((i) => !i.part), (i) => kind(i.names[0].name))
  // A path of the repository says nothing to who has the library as a dependency.
  for (const i of block.items) i.file = ""
  return [...[...groups].map(([name, items]): Block => ({ prose: `**${name}:** ${items.flatMap((i) => i.names).map((n) => `[\`${n.name}\`](#${n.id})`).join(", ")}` })), block]
}
