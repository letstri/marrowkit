import { base } from "./files.ts"
import type { Layer } from "./layers.ts"

// What a page is: its head, and blocks. A person's page and a generated one are the same thing, drawn
// by src/blocks.tsx and written as Markdown here.

/** A cell of a table: words, or code. */
export type Cell = string | { code: string }
export type Code = { code: string; lang: string; file?: string; /** What it is, when it is shut until it is asked for. */ fold?: string; /** The lines that are new since the step before, from 0. */ fresh?: number[]; /** Its calls stay on one line longer. */ wide?: true }
/** A public item, shut until it is asked for; constants that one comment is written over are one, each with an address of its own. */
export type Listed = { names: { id: string; name: string }[]; line: string; code: string; file: string; doc: string; /** It is open from the start. */ open?: true; /** It is a method, and stands under its type. */ part?: true }
export type Block =
  | { h: 2 | 3; text: string; id: string }
  | { prose: string }
  | Code
  | { table: { head: string[]; rows: Cell[][] }; label: string }
  | { frame: string; light: string; dark: string; label?: true }
  | { columns: Block[][] }
  | { layers: Layer[] }
  | { items: Listed[]; /** What has nothing written over it: its names alone. */ also: { id: string; name: string }[] }
  | { aside: string; to: string; words: string }
  | { door: string; to: string; line: string }
  | { way: { name: string; line: string }[] }
  | { share: { at: number; name: string; line: string }[]; back: string }
  | { cards: { name: string; line: string; code?: string }[] }
  | { index: { path: string; title: string; line: string }[] }
/** What of a block an address may lead to. */
type At = { id: string }
export const anchors = (b: object): At[] => { const { id, items = [], also = [] } = b as Partial<At & { items: Listed[]; also: At[] }>; return id ? [b as At] : [...items.flatMap((i) => i.names), ...also] }
/** Makes every anchor of a page the address of one place. */
export function distinct(blocks: Block[]): void {
  const seen = new Set<string>()
  for (const at of blocks.flatMap((b) => ("columns" in b ? b.columns.flat() : [b])).flatMap(anchors)) {
    const id = at.id
    for (let n = 2; seen.has(at.id); n++) at.id = `${id}-${n}`
    seen.add(at.id)
  }
}
export type Page = { path: string; /** What it is for, in words. */ title: string; /** What code calls it: a package, a command, a component. The page says it where it is used, and the search finds it. */ code?: string; line: string; section: string; blocks: Block[]; from: string; /** It is reached from another page, and in no list beside the pages. */ under?: true; /** Its place on the path from the beginning, for a page that is on it. */ step?: number }

export const slug = (words: string) => words.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")
export const h = (text: string, level: 2 | 3 = 2): Block => ({ h: level, text, id: slug(text) })

const cell = (c: Cell) => (typeof c === "string" ? c : c.code && "`" + c.code + "`").replaceAll("|", "\\|").replaceAll("\n", " ")
const fence = (b: Code) => {
  const marks = "`".repeat(Math.max(3, ...[...b.code.matchAll(/`+/g)].map((m) => m[0].length + 1)))
  return `${b.file ?? b.fold ? `${b.file ?? b.fold}:\n\n` : ""}${marks}${b.lang}\n${b.code}\n${marks}`
}
/** Where the same page is as Markdown. */
export const twin = (path: string) => (path === "/" ? "/index" : path) + ".md"

/** The page as Markdown: what a reader's tools and agents are given. */
export function markdown(p: Page): string {
  const parts = p.blocks.map(function one(b: Block): string {
    if ("columns" in b) return b.columns.flat().map(one).join("\n\n")
    if ("h" in b) return "#".repeat(b.h) + " " + b.text
    if ("prose" in b) return b.prose.replace(/\]\(\//g, `](${base}/`)
    if ("code" in b) return fence(b)
    if ("table" in b) return [b.table.head, b.table.head.map(() => "---"), ...b.table.rows.map((r) => r.map(cell))].map((r) => `| ${r.join(" | ")} |`).join("\n")
    if ("layers" in b) return ["| Part | What it does | Made of | Needs | Take only this if |", "|---|---|---|---|---|", ...b.layers.map((l) => `| ${l.name} | ${l.line} | ${l.parts.map((p) => `[${p.name}](${p.to.startsWith("/") ? base + p.to : p.to})${p.code && p.code !== p.name ? ` (\`${p.code}\`)` : ""}: ${p.line}`).join("; ")} | ${l.id === "app" ? "what you take" : l.on.join(", ")} | ${l.only ?? ""} |`)].join("\n")
    if ("frame" in b) return `(A picture of it: ${b.frame.replace("on-", "")}.)`
    if ("items" in b) return [...b.items.map((i) => [`### ${i.names.map((n) => n.name).join(", ")}`, fence({ code: i.code, lang: "blood", file: i.file }), i.doc].filter(Boolean).join("\n\n")), ...(b.also.length ? [`Also public: ${b.also.map((n) => "`" + n.name + "`").join(", ")}.`] : [])].join("\n\n")
    if ("aside" in b) return `> ${b.aside} [${b.words}](${base}${b.to})`
    if ("door" in b) return `[${b.door}](${b.to}). ${b.line}`
    if ("way" in b) return b.way.map((s, i) => `${i + 1}. **${s.name}.** ${s.line}`).join("\n")
    if ("share" in b) return `An example: ${b.share.map((s) => `${s.name} (${s.line})`).join(", then ")}. ${b.back}`
    if ("cards" in b) return b.cards.map((s, i) => `${i + 1}. **${s.name}.** ${s.line}${s.code ? ` \`${s.code}\`` : ""}`).join("\n")
    if ("index" in b) return b.index.map((i) => `- [${i.title}](${base}${twin(i.path)}): ${i.line}`).join("\n")
    return ""
  })
  return [`# ${p.title}`, p.line, ...parts.filter(Boolean)].join("\n\n") + "\n"
}