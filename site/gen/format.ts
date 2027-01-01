// Blood laid out in lines of at most WIDTH, for what the site shows: Blood itself has no formatter yet.
// It works on tokens and moves only the space between them, so what it gives is the same code; that is
// asked of every text it lays out, and one it cannot lay out so is given back as it was. What breaks,
// breaks where the language lets a statement go on: after an open bracket or a comma, before an operator.
// What is short stays on one line, and lines a person broke stay broken.

export const WIDTH = 80
let width = WIDTH
const STEP = 4

type Tok = { s: string; kind: "word" | "text" | "note" | "sign"; /** Line breaks before it. */ nl: number; /** Space before it. */ sp: boolean; line: number }
type Group = { open: Tok; close: Tok; params: El[]; items: Item[]; /** A note after the bracket, on its line. */ note?: Tok; /** It stays open: a person broke it, or a note is in it. */ shut: boolean; /** Never opened: needs { Fs }. */ whole: boolean; /** More than one of its lines was a person's. */ rows: boolean }
type El = Tok | Group
type Item = { els: El[]; note?: Tok; blank: boolean; /** On the line of the item before it. */ beside: boolean }
const isGroup = (e: El): e is Group => "open" in e
const head = (e: El): Tok => (isGroup(e) ? e.open : e)
const last = (e: El): Tok => (isGroup(e) ? e.close : e)

class Odd extends Error {}
const SIGNS = ["..=", "...", "..", "->", "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "+=", "-=", "*=", "/=", "%=", "|=", "&=", "^=", "<<"]
const PAIRS: Record<string, string> = { "(": ")", "[": "]", "{": "}" }

/** Where a string that starts at i ends: what ${ } holds is code, with strings of its own. */
function stringEnd(t: string, i: number): number {
  const raw = /^r(#*)"/.exec(t.slice(i, i + 12))
  if (raw) { const end = t.indexOf('"' + raw[1], i + raw[0].length); if (end < 0) throw new Odd("a string never ends"); return end + 1 + raw[1].length }
  for (let j = i + 1; j < t.length; j++) {
    if (t[j] === "\\") j++
    else if (t[j] === '"') return j + 1
    else if (t[j] === "$" && t[j + 1] === "$") j++
    else if (t[j] === "$" && t[j + 1] === "{") {
      let depth = 1
      for (j += 2; depth; j++) { if (j >= t.length) throw new Odd("a string never ends"); if (t[j] === '"') j = stringEnd(t, j) - 1; else depth += t[j] === "{" ? 1 : t[j] === "}" ? -1 : 0 }
      j--
    }
  }
  throw new Odd("a string never ends")
}

export function tokens(t: string): Tok[] {
  const out: Tok[] = []
  let nl = 0, sp = false, line = 1
  for (let i = 0; i < t.length; ) {
    if (t[i] === "\n") { nl++; line++; i++; continue }
    if (/\s/.test(t[i])) { sp = true; i++; continue }
    let end: number, kind: Tok["kind"] = "sign"
    const rest = t.slice(i, i + 200)
    if (rest.startsWith("//")) { end = t.indexOf("\n", i); if (end < 0) end = t.length; kind = "note" }
    else if (t[i] === '"' || /^r#*"/.test(rest)) { end = stringEnd(t, i); kind = "text" }
    else if (/^'(\\.[^']*|[^\\'])'/u.test(rest)) { end = i + /^'(\\.[^']*|[^\\'])'/u.exec(rest)![0].length; kind = "text" }
    else { const word = /^(@[\w.]+|r#\w+|\d\w*(\.\d\w*)?|[\p{L}_][\p{L}\p{N}_]*)/u.exec(t.slice(i, i + 400)); if (word) { end = i + word[0].length; kind = "word" } else end = i + (SIGNS.find((s) => rest.startsWith(s))?.length ?? 1) }
    const s = t.slice(i, end).trimEnd()
    out.push({ s, kind, nl, sp: sp || nl > 0, line })
    line += s.split("\n").length - 1
    nl = 0; sp = false; i = end
  }
  return out
}

/** Operators, the loosest first: a long expression breaks before the loosest it has. */
const LEVELS = [["??"], ["||"], ["&&"], ["|"], ["+", "-"], ["*", "/", "%"]]
const JOINS = new Set([...LEVELS.flat(), "==", "!=", "<=", ">=", "<", ">", "=", "=>", "->", "is", "else", "catch", "needs", "fails", "where", "requires", "ensures", ")", "]", "}", ","])
const OPENS = new Set([...LEVELS.flat(), "==", "!=", "<=", ">=", "=", "=>", "->", ",", "else", "is", "in", "return"])

/** Whether b, on a line of its own, goes on with what a ends. */
const goesOn = (a: Tok, b: Tok, after?: Tok) => (OPENS.has(a.s) && a.kind !== "text" && a.s !== "return" && a.s !== ",") || (b.kind !== "text" && JOINS.has(b.s) && !(b.s === "-" && !after?.sp)) || (b.s === "." && !after?.sp && /^[a-z_0-9]/.test(after?.s ?? ""))

function parse(all: Tok[]): Item[] {
  let at = 0
  const items = (close?: string, arms = false): { items: Item[]; params: El[]; note?: Tok } => {
    const out: Item[] = []
    let els: El[] = [], params: El[] = [], angle = 0, start: Tok | undefined, note: Tok | undefined, wants = "", before = 0
    const end = () => { if (els.length) out.push({ els, blank: start!.nl > 1, beside: out.length > 0 && start!.nl === 0 }); els = []; angle = 0; wants = "" }
    for (; at < all.length; ) {
      const t = all[at]
      if (t.kind !== "note" && close && t.s === close) { end(); return { items: out, params, note } }
      if (t.kind === "note") {
        if (t.nl === 0 && at > 0) {
          // After a bracket, or after an item.
          if (!els.length && !out.length) { if (note) throw new Odd("two notes"); note = t }
          else if (els.length) { const next = all[at + 1]; if (next && next.nl && next.s !== close && goesOn(last(els.at(-1)!), next, all[at + 2])) throw new Odd("a note inside a statement"); end(); out.at(-1)!.note = t }
          else if (!out.at(-1)!.note) out.at(-1)!.note = t
          else throw new Odd("two notes")
        } else { if (els.length) { const next = all.slice(at).find((x) => x.kind !== "note"); if (next && next.s !== close && goesOn(last(els.at(-1)!), next, undefined)) throw new Odd("a note inside a statement"); end() } out.push({ els: [t], blank: t.nl > 1, beside: false }) }
        at++
        continue
      }
      if (els.length && t.nl && !goesOn(last(els.at(-1)!), t, all[at + 1]) && !(close && close !== "}" && word(t, "for", "if")) && !(t.s === "{" && els.some((e) => word(e, "if", "while", "for", "match", "fn", "loop", "provide")))) end()
      if (!els.length) start = t
      if (t.kind !== "text" && PAIRS[t.s]) {
        const prev = els.at(-1), name = prev && !isGroup(prev) ? prev.s : ""
        at++
        const isArms = t.s === "{" && (wants === "match" || name === "catch")
        const inner = items(PAIRS[t.s], isArms), shutter = all[at]
        if (!shutter) throw new Odd("a bracket never shuts")
        at++
        const first = inner.items[0] && head(inner.items[0].els[0])
        const bare = inner.items.some((x, i) => i > 0 && ![",", ";"].includes(last(inner.items[i - 1].els.at(-1)!).s))
        els.push({ open: t, close: shutter, params: inner.params, items: inner.items, note: inner.note, rows: inner.items.some((x) => !x.beside && x !== inner.items[0]),
          shut: Boolean(inner.note || first?.nl || bare || inner.items.some((x) => x.note || (!isGroup(x.els[0]) && x.els[0].kind === "note"))), whole: ["needs", "fails", "from"].includes(name) })
        if (t.s === "{") wants = ""
        continue
      }
      if (t.kind === "sign" && t.s === "<" && !t.sp && els.length) angle++
      else if (angle && t.s === ">") angle--
      if (t.s === "match" && t.kind === "word") wants = "match"
      els.push(t)
      at++
      // What a comma before the arrow ended was a parameter: `{ mut v, _w => … }`.
      if (t.s === "=>" && close === "}" && !arms && !params.length && out.every((x) => !x.note && word(x.els.at(-1)!, ","))) { params = [...out.flatMap((x) => x.els), ...els]; els = []; out.length = 0 }
      else if ((t.s === "," && !angle && close) || t.s === ";") end()
      if (at === before) throw new Odd("stuck")
      before = at
    }
    if (close) throw new Odd("a bracket never shuts")
    end()
    return { items: out, params, note }
  }
  const { items: out } = items()
  if (at < all.length) throw new Odd("a bracket that opens nothing")
  return out
}

/** The space between two neighbours on one line: what the source has, or what its line break stood for. */
function gap(a: Tok, b: Tok): string {
  if (!b.nl) return b.sp ? " " : ""
  return ["(", "["].includes(a.s) || [")", "]", ",", ";"].includes(b.s) || (b.s === "." && a.s !== "=>" && a.s !== "=" && a.s !== "," && !LEVELS.flat().includes(a.s)) ? "" : " "
}
const joined = (els: El[]): string | undefined => {
  let s = ""
  for (const [i, e] of els.entries()) { const t = flat(e); if (t === undefined) return; s += (i ? gap(last(els[i - 1]), head(e)) : "") + t }
  return s
}
/** It on one line, or nothing when it may not be. */
function flat(e: El): string | undefined {
  if (!isGroup(e)) return e.s.includes("\n") ? undefined : e.s
  if (e.shut) return
  const parts = [e.params, ...e.items.map((i) => i.els)].filter((p) => p.length).map(joined)
  if (parts.includes(undefined)) return
  const pad = e.open.s === "{" && parts.length ? " " : ""
  return e.open.s + pad + parts.join(" ") + pad + e.close.s
}

const isOp = (els: El[], i: number) => { const e = els[i], next = els[i + 1]; return i > 0 && next !== undefined && !isGroup(e) && e.kind === "sign" && e.sp && head(next).sp }
const word = (e: El | undefined, ...names: string[]) => e !== undefined && !isGroup(e) && e.kind !== "text" && names.includes(e.s)
const isBlock = (e: El | undefined): e is Group => e !== undefined && isGroup(e) && e.open.s === "{" && !e.whole
const canOpen = (g: Group) => g.items.length > 0 && !g.whole && (g.shut || g.params.length > 0 || flat(g) === undefined || flat(g)!.length > 14)

/** One statement, item or argument, from column col; tail is what stands after its end on the same line. */
function lay(els: El[], ind: number, col: number, tail: number): string {
  const one = joined(els)
  if (one !== undefined && col + one.length + tail <= width) return one
  let within = 0 // Up to where an expression that broke before its operators goes.
  const breaks = new Map<number, number>(), open = new Set<number>(), closed = new Set<number>()
  // [x for x in xs if x > 1], a part a line.
  const each = els.findIndex((e, i) => i > 0 && word(e, "for"))
  if (each > 0 && !els.some((e) => word(e, "=>", "fn", "impl"))) { breaks.set(each, ind); const only = els.findIndex((e, i) => i > each && word(e, "if")); if (only > 0) breaks.set(only, ind) }
  /** The width of what follows i up to where a line may next end. */
  const until = (i: number): number => {
    let n = 0
    for (let j = i; j < els.length; j++) {
      if (breaks.has(j)) return n
      const e = els[j]
      if (j) n += gap(last(els[j - 1]), head(e)).length
      if (isGroup(e) && !closed.has(j) && (open.has(j) || canOpen(e))) return n + e.open.s.length + (e.params.length ? 1 + (joined(e.params)?.length ?? 0) : 0)
      n += (flat(e) ?? "").length
    }
    return n + tail
  }
  let s = "", c = col
  const put = (t: string) => { s += t; const at = t.lastIndexOf("\n"); c = at < 0 ? c + t.length : t.length - at - 1 }
  for (let i = 0; i < els.length; i++) {
    const e = els[i]
    if (breaks.has(i)) put("\n" + " ".repeat(breaks.get(i)!)); else if (i) put(gap(last(els[i - 1]), head(e)))

    // What if and its elses are is all on a line, or all open.
    if (word(e, "if") && !word(els[i - 1], "else")) {
      const mine: number[] = []
      for (let j = i + 1; j < els.length; ) {
        while (j < els.length && !isBlock(els[j]) && !word(els[j], "=>", ",")) j++
        if (!isBlock(els[j])) break
        mine.push(j)
        if (!word(els[j + 1], "else")) break
        j += 2
        if (isBlock(els[j])) { mine.push(j); break }
      }
      if (mine.length > 1) { const all = joined(els.slice(i, mine.at(-1)! + 1)); if (all === undefined || c + all.length + until(mine.at(-1)! + 1) > width) for (const j of mine) open.add(j) }
    }

    // An expression that does not fit breaks before its loosest operator.
    if (i === 0 || word(els[i - 1], "=", "+=", "-=", "=>", "return", "if", "while", "match", "in", "assert", "requires") || (word(els[i - 1], ":") )) {
      const header = word(els[i - 1], "if", "while", "match", "in")
      let to = i
      while (to < els.length && !word(els[to], "=>", "else", "=", ",", "if", "match") && !(header && isBlock(els[to]))) to++
      const ops = els.slice(i, to).flatMap((_, k) => (isOp(els, i + k) ? [i + k] : []))
      const level = LEVELS.find((l) => ops.some((o) => l.includes((els[o] as Tok).s)))
      if (level && !els.slice(i, to).some((_, k) => breaks.has(i + k))) {
        const text = joined(els.slice(i, to)), final = els[to - 1], lead = isBlock(final) && !header && canOpen(final) ? joined(els.slice(i, to - 1)) : undefined
        // A condition's block opens, and what follows an arrow or an else finds its own room.
        const after = header && isBlock(els[to]) ? 2 : word(els[to], "=>") ? 3 : to < els.length ? until(to) : tail
        const fits = (text !== undefined && c + text.length + after <= width) || (lead !== undefined && c + lead.length + 3 + (joined((final as Group).params)?.length ?? 0) <= width)
        if (!fits) {
          for (const o of ops) if (level.includes((els[o] as Tok).s)) breaks.set(o, ind + STEP)
          within = to
          // The block of a condition in several lines stands apart from it.
          if (header && isBlock(els[to])) { breaks.set(to, ind); open.add(to) }
        } else if (header && isBlock(els[to]) && (joined(els.slice(i, to + 1)) ?? " ".repeat(width)).length + c + until(to + 1) > width) open.add(to)
      } else if (!level) {
        // One call after another breaks before each, when no bracket has enough in it to open.
        const calls = els.slice(i, to).flatMap((_, k) => (k && word(els[i + k], ".") && (!(els[i + k] as Tok).sp || (els[i + k] as Tok).nl > 0) && isGroup(els[i + k + 2] ?? els[i]) ? [i + k] : []))
        const text = joined(els.slice(i, to))
        if (calls.length > 2 && (text === undefined || c + text.length + (to < els.length ? 2 : tail) > width) && !els.slice(i, to).some((e) => isGroup(e) && canOpen(e))) { for (const k of calls) breaks.set(k, ind + STEP); within = to }
      }
    }

    if (!isGroup(e)) { put(e.s); continue }
    const f = flat(e)
    if (f !== undefined && !open.has(i) && (c + f.length + until(i + 1) <= width || !canOpen(e))) { put(f); closed.add(i); continue }
    if (!e.items.length) { put(e.open.s + (e.params.length ? " " + joined(e.params) + " " : "") + (e.note ? " " + e.note.s + "\n" + " ".repeat(ind) : "") + e.close.s); continue }
    // Operands on lines of their own stand a step in, and so does what they open.
    const from = i < within && [...breaks].some(([at, to]) => at <= i && to > ind) ? ind + STEP : ind
    // A bracket round one thing that opens by itself is no step of its own.
    const [only] = e.items, end = only.els.at(-1)!
    if (e.open.s !== "{" && !e.shut && e.items.length === 1 && isGroup(end) && canOpen(end) && !only.els.some((_, k) => isOp(only.els, k))) { put(e.open.s); put(lay(only.els, from, c, until(i + 1) + 1)); put(e.close.s); continue }
    put(e.open.s + (e.params.length ? " " + joined(e.params) : "") + (e.note ? " " + e.note.s : ""))
    put(rows(e, from + STEP) + "\n" + " ".repeat(from) + e.close.s)
  }
  return s
}

/** What an open bracket holds, an item a line; those a person put on one line stay on it while they fit. */
function rows(g: Group, ind: number): string {
  let s = "", c = 0
  const small = g.open.s === "[" && !g.rows && g.items.length > 8 && g.items.every((i) => (joined(i.els)?.length ?? 99) <= 12)
  for (const [i, item] of g.items.entries()) {
    const one = joined(item.els), before = g.items[i - 1]
    if (i && item.beside && (g.rows || small) && last(before.els.at(-1)!).s === "," && one !== undefined && c + 1 + one.length <= width) { s += " " + one; c += 1 + one.length }
    else { const text = lay(item.els, ind, ind, 0); s += "\n" + (item.blank && i ? "\n" : "") + " ".repeat(ind) + text; const at = text.lastIndexOf("\n"); c = at < 0 ? ind + text.length : text.length - at - 1 }
    if (item.note) { s += " " + item.note.s; c = width }
  }
  return s
}

const same = (a: string, b: string) => { const [x, y] = [a, b].map((t) => tokens(t).map((k) => k.s)); return x.length === y.length && x.every((s, i) => s === y[i]) }

/** The code laid out. What cannot be read as Blood, or would not come out the same, is given back as it is. */
export function format(code: string, most = WIDTH): string {
  width = most
  try {
    const out = parse(tokens(code)).map((i, n) => (n ? (i.beside ? " " : i.blank ? "\n\n" : "\n") : "") + lay(i.els, 0, 0, 0) + (i.note ? " " + i.note.s : "")).join("")
    return same(code, out) ? out : code
  } catch (e) { if (e instanceof Odd) return code; throw e }
}
