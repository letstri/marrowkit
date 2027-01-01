import type { Item } from "./blood.ts"

// What a declaration takes, read from the source: a function's parameters, a struct's fields, an enum's values. Each with its
// type, what it is when left out, and the words written for it: over a field or a value, and for a parameter the line of the
// function's comment that begins with its name in backticks.

export type Prop = { name: string; type: string; default?: string; does: string }

/** Cuts at the commas (or line ends) that are inside no bracket, string or comment. */
export function parts(text: string, lines = false): string[] {
  const out: string[] = []
  let depth = 0, from = 0, quote = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"' && text[i - 1] !== "\\") quote = !quote
    if (quote) continue
    if (c === "/" && text[i + 1] === "/") { while (i < text.length && text[i] !== "\n") i++; i-- ; continue }
    // A closure's bars hold commas of their own: |mut ui.View<Msg>, i64| -> ().
    if (c === "|" && depth === 0 && /[:=,(]\s*$/.test(text.slice(from, i)) ) { i = text.indexOf("|", i + 1); continue }
    if ("([{<".includes(c) && !(c === "<" && text[i - 1] === " ")) depth++
    else if (")]}".includes(c) || (c === ">" && text[i - 1] !== "-" && text[i - 1] !== "=" && text[i - 1] !== " ")) depth--
    else if (depth === 0 && (c === "," || (lines && c === "\n"))) { out.push(text.slice(from, i)); from = i + 1 }
  }
  out.push(text.slice(from))
  return out.map((p) => p.trim()).filter(Boolean)
}

/** A name, its type and its default, of `name: type = default`. */
function one(text: string): Omit<Prop, "does"> | undefined {
  const m = /^(?:(?:mut|move)\s+)?(\w+)\s*:\s*([\s\S]*)$/.exec(text.replace(/^(\/\/\/.*\n\s*)+/, "").trim())
  if (!m) return
  let depth = 0, at = -1
  for (let i = 0; i < m[2].length && at < 0; i++) { const c = m[2][i]; if ("([{<".includes(c)) depth++; else if (")]}>".includes(c) && m[2][i - 1] !== "-") depth--; else if (c === "=" && depth <= 0 && m[2][i + 1] !== ">" && m[2][i + 1] !== "=") at = i }
  const type = (at < 0 ? m[2] : m[2].slice(0, at)).trim().replace(/\s+/g, " ")
  return { name: m[1], type: (/^mut\s/.test(text.trim()) ? "mut " : "") + type, ...(at >= 0 && { default: m[2].slice(at + 1).trim().replace(/,$/, "").replace(/\s+/g, " ") }) }
}

const said = (lines: string[]) => lines.map((l) => l.replace(/^\s*\/\/\/ ?/, "")).join(" ").replace(/\s+/g, " ").trim()

/** What a function's comment says of a parameter: the lines from "`name`: " to the next such line or an empty one. */
function told(doc: string, name: string): string {
  const lines = doc.split("\n")
  const at = lines.findIndex((l) => new RegExp("^(?:`\\w+`, )*`" + name + "`(?:, `\\w+`)*: ").test(l))
  if (at < 0) return sentence(doc, name)
  let to = at + 1
  while (to < lines.length && lines[to].trim() && !/^(`\w+`, )*`\w+`: /.test(lines[to]) && !/^ {4}/.test(lines[to])) to++
  return lines.slice(at, to).join(" ").replace(/^(`\w+`, )*`\w+`: /, "").replace(/\s+/g, " ").trim()
}

/** Else the sentence of the comment that names it, when one does. A line of a list is a piece of its own. */
function sentence(doc: string, name: string): string {
  const flat = doc.split(/\n\s*\n|\n(?=- )/).map((p) => p.replace(/^- /, "").replace(/\s+/g, " ").trim())
  for (const p of flat) if (!/^ {4}/.test(p)) for (const s of p.split(/(?<=\.)\s+(?=[A-Z`])/)) if (s.includes("`" + name + "`")) return s.replace(/:$/, ".")
  return ""
}

/** What the parameters every component has are, where its own comment does not say: each with the type it has there. */
const COMMON: Record<string, [RegExp, string]> = {
  v: [/^mut ui\.View\b/, "The view it is drawn into."],
  key: [/^str$/, "Its name among what stands beside it. What it keeps is kept under this name."],
  body: [/^\|mut ui\.View\b/, "What is drawn inside it."],
  w: [/^f32$/, "How wide it is, in points."],
  h: [/^f32$/, "How tall it is, in points."],
  name: [/^str$/, "What it is called: a screen reader hears it."],
  label: [/^str$/, "Its words."],
  msg: [/^(Option<)?Msg\b/, "What a press on it sends."],
}
/** And those whose type alone says what they are, in any function. */
const TYPED: typeof COMMON = {
  t: [/^Theme$/, "The theme: every colour, size and face it is drawn with."],
  r: [/^(mut )?(prim\.)?Root$/, "The kit's root: what the components keep, and what is open over the page."],
  o: [/Opts\b/, "What may be left out: the fields of its type."],
  scene: [/^(mut )?ui\.Scene\b/, "The page as it was drawn."],
}
/** The first are true of a function that draws, one that takes the view, and of no other. */
function common(p: Omit<Prop, "does">, draws: boolean): string {
  const name = p.name.replace(/^_/, "")
  return [TYPED[name], draws ? COMMON[name] : undefined].find((c) => c?.[0].test(p.type))?.[1] ?? ""
}

/** The parameters of a function, in order. */
export function params(i: Item): Prop[] {
  const open = i.sig.indexOf("(", i.sig.indexOf(i.name) + i.name.length + (/^\w+</.test(i.sig.slice(i.sig.indexOf(i.name))) ? generics(i.sig.slice(i.sig.indexOf(i.name) + i.name.length)) : 0))
  let depth = 0, close = open
  for (let k = open; k < i.sig.length; k++) { if (i.sig[k] === "(") depth++; else if (i.sig[k] === ")" && --depth === 0) { close = k; break } }
  // A method's first is the value it is called on.
  const self = i.name.includes(".") ? i.name.split(".")[0] : undefined
  const all = parts(i.sig.slice(open + 1, close)).flatMap((p) => one(p) ?? []), draws = all.some((p) => COMMON.v[0].test(p.type))
  return all.flatMap((o, k) => (k === 0 && o.type.replace(/^mut /, "").replace(/<.*/, "") === self ? [] : [{ ...o, does: told(i.doc, o.name) || common(o, draws) }]))
}
/** How long the generics after a name are: <Msg: prim.Rooted + std.Clone>. */
function generics(rest: string): number {
  if (rest[0] !== "<") return 0
  let depth = 0
  for (let k = 0; k < rest.length; k++) { if (rest[k] === "<") depth++; else if (rest[k] === ">" && --depth === 0) return k + 1 }
  return 0
}

/** The body of a struct or an enum, a member a piece: its comment's lines, then its own. */
function members(i: Item): { doc: string; text: string }[] {
  const body = i.sig.slice(i.sig.indexOf("{") + 1, i.sig.lastIndexOf("}"))
  const out: { doc: string; text: string }[] = []
  let doc: string[] = [], text: string[] = [], depth = 0
  const flush = () => { if (text.length) out.push({ doc: said(doc), text: text.join("\n") }); doc = []; text = [] }
  for (const l of body.split("\n")) {
    const t = l.trim()
    if (!t) continue
    if (depth === 0 && t.startsWith("///")) { if (text.length) flush(); doc.push(t); continue }
    if (depth === 0 && (t.startsWith("//") || t.startsWith("@"))) continue
    if (depth === 0 && text.length) flush()
    text.push(t)
    for (const c of t.replace(/"(?:[^"\\]|\\.)*"|\/\/.*$/g, "")) depth += "([{".includes(c) ? 1 : ")]}".includes(c) ? -1 : 0
  }
  flush()
  return out
}

/** The fields of a struct. */
export const fields = (i: Item): Prop[] => members(i).flatMap((m) => { const o = one(m.text.replace(/,$/, "")); return o ? [{ ...o, does: m.doc }] : [] })

/** The values of an enum: what it is called, what it carries, and its words. */
export const values = (i: Item): Prop[] => members(i).flatMap((m) => { const [, name, rest = ""] = /^(\w+)\s*([\s\S]*?),?$/.exec(m.text) ?? []; return name ? [{ name, type: rest.replace(/\s+/g, " "), does: m.doc }] : [] })

/** A function's comment without the lines its table already has. */
export function rest(doc: string): string {
  const out: string[] = []
  let skip = false
  for (const l of doc.split("\n")) {
    if (/^(`\w+`, )*`\w+`: /.test(l)) { skip = true; continue }
    if (skip && l.trim() && !/^ {4}/.test(l)) continue
    skip = false
    out.push(l)
  }
  return out.join("\n").trim()
}

/** What these are is true wherever a sentence says it of the component with another of its parameters. */
const PLAIN = ["w", "h", "body"]
/** The rows with each sentence said once: one that names several stands at the first, or at the first that is not plain. */
function once(rows: Prop[], draws = false): Prop[] {
  const said = Map.groupBy(rows.filter((r) => r.does), (r) => r.does)
  return rows.map((r) => {
    const all = said.get(r.does) ?? [r], first = all.find((o) => !PLAIN.includes(o.name)) ?? all[0]
    return r === first || all.length < 2 ? r : { ...r, does: (PLAIN.includes(r.name) && common(r, draws)) || `See \`${first.name}\`.` }
  })
}

/** What a declaration takes, and what a table of it is headed by. */
export function taken(i: Item): { head: "Parameter" | "Field" | "Value"; rows: Prop[] } | undefined {
  if (i.kind === "fn") { const rows = once(params(i), /\bmut ui\.View\b/.test(i.sig)); return rows.length ? { head: "Parameter", rows } : undefined }
  if (i.kind === "struct") { const rows = once(fields(i)); return rows.length ? { head: "Field", rows } : undefined }
  if (i.kind === "enum") { const rows = once(values(i)); return rows.length ? { head: "Value", rows } : undefined }
}
