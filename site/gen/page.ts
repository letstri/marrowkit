import { base } from "./files.ts"
import type { Layer } from "./layers.ts"

// What a page is: its head, and blocks. A person's page and a generated one are the same thing, drawn
// by src/blocks.tsx and written as Markdown here.

/** A cell of a table: words, or code. */
export type Cell = string | { code: string }
export type Code = { code: string; lang: string; file?: string; /** What it is, when it is shut until it is asked for. */ fold?: string }
/** A public item, shut until it is asked for. */
export type Listed = { id: string; name: string; line: string; code: string; file: string; doc: string }
export type Block =
  | { h: 2 | 3; text: string; id: string }
  | { prose: string }
  | Code
  | { table: { head: string[]; rows: Cell[][] }; label: string }
  | { frame: string; light: string; dark: string; label?: true }
  | { columns: Block[][] }
  | { layers: Layer[]; small: boolean }
  | { items: Listed[] }
  | { aside: string; to: string; words: string }
  | { build: string; took: string; job: string; /** Each with how long it took: the first without is the one it is on. */ steps: [string, string?][] }
  | { index: { path: string; title: string; code?: string; line: string }[] }
export type Page = { path: string; /** What it is for, in words. */ title: string; /** What code calls it: a package, a command, a component. */ code?: string; line: string; section: string; blocks: Block[]; from: string; /** It is reached from another page, and in no list beside the pages. */ under?: true }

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
    if ("layers" in b) return ["| Layer | What it does | Parts | Stands on | Take only this if |", "|---|---|---|---|---|", ...b.layers.map((l) => `| ${l.name} | ${l.line} | ${l.parts.map((p) => `[${p.name}](${p.to.startsWith("/") ? base + p.to : p.to})${p.code ? ` (\`${p.code}\`)` : ""}: ${p.line}`).join("; ")} | ${l.id === "app" ? "what you take" : l.on.join(", ")} | ${l.only ?? ""} |`)].join("\n")
    if ("frame" in b) return `(A picture of it: ${b.frame.replace("on-", "")}.)`
    if ("items" in b) return b.items.map((i) => [`### ${i.name}`, fence({ code: i.code, lang: "blood", file: i.file }), i.doc].filter(Boolean).join("\n\n")).join("\n\n")
    if ("aside" in b) return `> ${b.aside} [${b.words}](${base}${b.to})`
    if ("build" in b) return `(A picture of a build's page: ${b.build}, ${b.job}. ${b.steps.map(([name, took]) => `${name}${took ? ", " + took : ""}`).join("; ")}.)`
    if ("index" in b) return b.index.map((i) => `- [${i.title}](${base}${twin(i.path)}): ${i.line}`).join("\n")
    return ""
  })
  return [`# ${p.title}${p.code ? ` (\`${p.code}\`)` : ""}`, p.line, ...parts.filter(Boolean)].join("\n\n") + "\n"
}