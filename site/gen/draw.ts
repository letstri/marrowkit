import { Marked } from "marked"
import { createHighlighter, type ThemeRegistration } from "shiki"
import type { Block, Listed, Page } from "./page.ts"
import grammar from "./blood.grammar.ts"
import { base } from "./files.ts"

// Markdown and code as HTML, once, as the site is built: a reader's browser gets neither library.

/** What the inks of site.css are for, in every language shown: a class each, whose colour is the theme's, light or dark. */
const inks: Record<string, string[]> = {
  /** Neither is a string to a reader: an argument of a command, and what a string has put in it. */
  "": ["string.unquoted.argument", "meta.interpolation"],
  c: ["comment", "punctuation.definition.comment"],
  s: ["string", "markup.inserted", "constant.character"],
  n: ["constant", "variable.other.option"],
  k: ["keyword.control", "keyword.other", "storage"],
  t: ["support.type"],
  f: ["entity.name.function", "entity.name.command", "support.function", "entity.name.tag", "support.type.property-name"],
  a: ["entity.other.attribute-name", "markup.deleted"],
}
const names = Object.keys(inks)
const colour = (i: number) => "#00000" + (i + 1)
const theme: ThemeRegistration = { name: "inks", type: "light", fg: "#000000", bg: "#ffffff", settings: names.map((n, i) => ({ scope: inks[n], settings: { foreground: colour(i) } })) }
const shiki = await createHighlighter({
  langs: [grammar, "sh", "diff", "json", "yaml"],
  themes: [theme],
})

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** Code, a line at a time. */
export function coloured(code: string, lang: string): string[] {
  if (!shiki.getLoadedLanguages().includes(lang)) return code.split("\n").map(escape)
  return shiki.codeToTokensBase(code, { lang: lang as "tsx", theme }).map((line) => {
    const runs: [string | undefined, string][] = []
    for (const t of line) {
      const ink = names[Number(t.color?.slice(-1)) - 1]
      const last = runs.at(-1)
      if (last && (last[0] === ink || !t.content.trim())) last[1] += t.content
      else runs.push([ink, t.content])
    }
    return runs.map(([ink, s]) => (ink ? `<span class="${ink}">${escape(s)}</span>` : escape(s))).join("")
  })
}

const marked = new Marked({
  renderer: {
    // A doc comment's "<title>" is words, not an element.
    html: (t) => escape(t.text),
    // An address of the site is under the path it is served under.
    link(t) { return `<a href="${t.href.startsWith("/") ? base : ""}${escape(t.href)}">${this.parser.parseInline(t.tokens)}</a>` },
    // A table scrolls in its own room, and so takes the keyboard.
    table(t) {
      const row = (cells: typeof t.header, tag: string) => `<tr>${cells.map((c, i) => (tag === "td" && i === 0 ? `<th scope="row">${this.parser.parseInline(c.tokens)}</th>` : `<${tag}${tag === "th" ? ' scope="col"' : ""}>${this.parser.parseInline(c.tokens)}</${tag}>`)).join("")}</tr>`
      return `<div class="scroll" role="region" aria-label="Table" tabindex="0"><table><thead>${row(t.header, "th")}</thead><tbody>${t.rows.map((r) => row(r, "td")).join("")}</tbody></table></div>`
    },
    code: ({ text, lang }) => `<pre class="scroll" tabindex="0"><code>${coloured(text, lang ?? "text").join("\n")}</code></pre>`,
  },
})
export const html = (text: string) => marked.parse(text, { async: false }).trim()

export type Drawn =
  | { h: 2 | 3; text: string; id: string }
  | { html: string }
  | DrawnCode
  | Extract<Block, { table: unknown } | { frame: unknown } | { layers: unknown } | { index: unknown } | { aside: unknown } | { build: unknown }>
  | { columns: Drawn[][] }
  | { items: Listed[] }
export type DrawnCode = { code: string; file?: string; fold?: string }
export type DrawnPage = Omit<Page, "blocks" | "from"> & { blocks: Drawn[]; from: string }

export function drawn(b: Block): Drawn {
  if ("prose" in b) return { html: html(b.prose) }
  if ("code" in b) return { code: coloured(b.code, b.lang).join("\n"), file: b.file, fold: b.fold }
  if ("items" in b) return { items: b.items.map((i) => ({ ...i, code: coloured(i.code, "blood").join("\n"), doc: i.doc && html(i.doc) })) }
  if ("columns" in b) return { columns: b.columns.map((c) => c.map(drawn)) }
  return b
}