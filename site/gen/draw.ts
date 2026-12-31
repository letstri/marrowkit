import { Marked } from "marked"
import { createHighlighter, type ThemeRegistration } from "shiki"
import type { Block, Page } from "./page.ts"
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
  langs: [grammar, "sh", "diff", "json", "toml", "yaml"],
  themes: [theme],
})

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** Code, a line at a time. A language with no grammar here stops the build. */
export function coloured(code: string, lang: string): string[] {
  if (!lang || lang === "text") return code.split("\n").map(escape)
  if (!shiki.getLoadedLanguages().includes(lang)) throw new Error(`gen/draw.ts has no inks for ${lang}: ${code.slice(0, 60)}`)
  return shiki.codeToTokensBase(code, { lang: lang as "tsx", theme }).map((line) => {
    const runs: [string | undefined, string][] = []
    for (const t of line) {
      const ink = names[Number(t.color?.slice(-1)) - 1]
      const last = runs.at(-1)
      if (last && (last[0] === ink || !t.content.trim())) last[1] += t.content
      else runs.push([ink, t.content])
    }
    const span = (ink: string, s: string) => `<span class="${ink}">${escape(s)}</span>`
    // A command's words are marked one by one, so that the page can fold its line between them and not inside one. A comment stays whole.
    return runs.map(([ink, s]) => (!ink ? escape(s) : lang === "sh" && ink !== "c" ? s.replace(/\S+/g, (w) => span(ink, w)) : span(ink, s))).join("")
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
    // Lines set in by four spaces, as a doc comment shows a call, are Blood; a fence says its own language.
    code({ text, lang, codeBlockStyle }) { const [of = codeBlockStyle === "indented" ? "blood" : "text"] = (lang ?? "").split(" ").filter(Boolean); return `<pre class="scroll" tabindex="0"><code data-lang="${of}">${coloured(text, of).join("\n")}</code></pre>` },
  },
})
export const html = (text: string) => marked.parse(text, { async: false }).trim()
const inline = (text: string) => marked.parseInline(text, { async: false })

export type Drawn =
  | { h: 2 | 3; text: string; id: string }
  | { html: string }
  | DrawnCode
  | Extract<Block, { table: unknown } | { frame: unknown } | { grid: unknown } | { index: unknown } | { aside: unknown } | { door: unknown } | { way: unknown } | { share: unknown } | { cards: unknown }>
  | { columns: Drawn[][] }
  | Extract<Block, { items: unknown }>
export type DrawnCode = { code: string; lang: string; file?: string; fold?: string }
export type DrawnPage = Omit<Page, "blocks"> & { blocks: Drawn[]; /** The page's line, its links with it. */ lead: string }

export function drawn(b: Block): Drawn {
  if ("prose" in b) return { html: html(b.prose) }
  if ("code" in b) return { code: coloured(b.code, b.lang).map((l, i) => (b.fresh?.includes(i) ? `<ins>${l}</ins>` : l)).join("\n"), lang: b.lang, file: b.file, fold: b.fold }
  if ("items" in b) return { ...b, items: b.items.map((i) => ({ ...i, code: coloured(i.code, "blood").join("\n"), doc: i.doc && html(i.doc), ...(i.takes && { takes: { head: i.takes.head, rows: i.takes.rows.map((r) => ({ ...r, does: inline(r.does) })) } }) })) }
  if ("columns" in b) return { columns: b.columns.map((c) => c.map(drawn)) }
  return b
}

const BLOOD = "https://blood-lang.org"
/** A page as it is drawn. The first time its words name Blood they say where it is from. */
export function page(p: Page): DrawnPage {
  let said = false
  // Not in code, nor in a link, which has words of its own.
  const once = (text: string) => text.replace(/`[^`]*`|\[[^\]]*\]\([^)]*\)|\bBlood\b/g, (m) => { if (said || (m !== "Blood" && !m.includes(BLOOD))) return m; said = true; return m === "Blood" ? `[Blood](${BLOOD})` : m })
  const lead = marked.parseInline(once(p.line), { async: false })
  return { ...p, lead, blocks: p.blocks.map((b) => drawn("prose" in b ? { prose: once(b.prose) } : b)) }
}
