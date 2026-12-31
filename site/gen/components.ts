import { fileOf } from "../../release/home.ts"
import { ADD } from "./layers.ts"
import { dedent, items, region, type Item } from "./blood.ts"
import type { Frame, Key } from "./desk.ts"
import { files, read, sources } from "./files.ts"
import { used } from "./used.ts"
import { h, type Block, type Cell, type Page } from "./page.ts"
import { first, listed } from "./reference.ts"
import { fields } from "./props.ts"

const stem = (file: string) => file.split("/").at(-1)!.replace(/\.\w+$/, "")

const RANK: Record<string, number> = { fn: 0, enum: 1, struct: 1, trait: 1, type: 1, const: 2 }

/** The body of a frame's function, as an app writes it: its own messages, and a width in points. */
const call = (body: string) => dedent(body.replace(/^(\/\/\/ .*\n)*/, "").replace(/^[^\n]*\{\n?/, "").replace(/\s*\}$/, "").split("\n")).replace(/\bDid\./g, "Msg.").replace(/\bSHOW_W\b/g, "300.0").replace(/\bread_back\("\w+"\)/g, "r.scrolls")

/** What an app writes for a component that keeps its own value: what stands in the page, then what opens over it. */
const body = (name: string) => {
  const own = name.replaceAll("-", "_"), over = read("site/desk/shown.blood").includes(`fn over_${own}(`)
  return call(region("site/desk/shown.blood", "show_" + own).text) + (over ? "\n\n// After the page\n" + call(region("site/desk/shown.blood", "over_" + own).text) : "")
}

/** What a component is called where its own name does not say it; its line where the kit's says nothing to a newcomer. */
const CALLED: Record<string, [string, string?]> = {
  ask: ["Question card"], command: ["Command palette"], divider: ["Resizable panes"], dock: ["Tabs in panes"], field: ["Form field"], listbox: ["List to choose from"],
  icon: ["Icons"], row: ["List row"], preview: ["Small table"], attachment: ["File or picture"], shortcut: ["Shortcut field"], suspense: ["Suspense", "What stands in the place of something still coming, and what is shown when it fails."],
  "tab-strip": ["Tabs of documents"], theme: ["Colours and sizes", "Every colour, size, face and movement the components use, in dark and light."], run: ["The window and its loop", "What opens the window and runs the app: one call."], rule: ["Separator", "A line between two things, across or down."], toaster: ["Toasts"], viewer: ["Image viewer"], "virtual-list": ["Very long list"],
}

/** A frame drawn on a page of the bench's own height, cut to what is drawn on it: the lowest edge of a box, a word or a line. */
function fit(html: string): string {
  const [, w, h] = /^<div class="snap" style="width:([\d.]+)px;height:([\d.]+)px;">/.exec(html) ?? []
  if (h !== "700") return html
  let low = 0
  for (const [, style] of html.matchAll(/<div class="[^"]*" style="([^"]*)"/g)) {
    const top = /(?:^|;)top:([\d.-]+)px/.exec(style), tall = /(?:^|;)height:([\d.]+)px/.exec(style), size = /font-size:([\d.]+)px/.exec(style)
    if (!top || (tall?.[1] === h && /(?:^|;)width:([\d.]+)px/.exec(style)?.[1] === w)) continue
    low = Math.max(low, Number(top[1]) + (tall ? Number(tall[1]) : size ? Number(size[1]) * 1.3 : 0))
  }
  for (const [, d] of html.matchAll(/ d="([^"]*)"/g)) for (const [, c, rest] of d.matchAll(/([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi)) {
    const n = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number)
    if (c === "V") low = Math.max(low, ...n)
    else if (c === "A") for (let i = 6; i < n.length; i += 7) low = Math.max(low, n[i] + n[i - 5])
    else if (c !== "H" && c !== "Z" && c === c.toUpperCase()) for (let i = 1; i < n.length; i += 2) low = Math.max(low, n[i])
  }
  return low ? html.replace(`height:${h}px;`, `height:${Math.min(Number(h), Math.ceil(low) + 2)}px;`) : html
}

/** What each is for: the groups of the list beside a page. One in no group stops the build. */
const FOR: Record<string, string[]> = {
  Foundations: ["theme", "scheme", "icon", "run", "devtools"],
  Buttons: ["button", "toggle", "toggle-group", "segmented", "toolbar", "shortcut"],
  Fields: ["text-field", "textarea", "field", "number-field", "checkbox", "switch", "radio-group", "slider", "select", "combobox", "date-picker", "date-input", "time-input", "calendar", "trigger-menu"],
  "Lists and tables": ["list", "row", "listbox", "tree", "table", "preview", "virtual-list", "accordion", "collapsible"],
  Popups: ["menu", "context-menu", "dialog", "popover", "hover-card", "command", "toaster", "viewer"],
  Layout: ["sidebar", "tabs", "tab-strip", "dock", "divider", "scroll-area", "title-bar", "card", "breadcrumb", "rule", "focus-ring"],
  Messages: ["alert", "notice", "badge", "progress", "meter", "spinner", "empty-state", "suspense", "ask", "markdown", "attachment", "avatar"],
}
const groupOf = (name: string) => { const g = Object.keys(FOR).find((g) => FOR[g].includes(name)); if (!g) throw new Error(`gen/components.ts: ${name} is in no group of FOR`); return g }
/** What every component stands on is no one's, whoever's example calls it first. */
const UNDER = ["theme"]
/** Which of a file's components what is of none of them stands with, where it is not the first. */
const HOME: Record<string, string> = { "kit/panel.blood": "popover", "kit/toast.blood": "toaster", "kit/motion.blood": "theme" }

/** The theme's fields, with what is written over each. */
const THEME = fields(items("kit/theme.blood").find((i) => i.name === "Theme")!)

// A file with nothing public is only for the other components.
const kitFiles = sources("kit").filter((f) => items(f).length)

/** What only the kit's own files use, though they may: a size of a drawing, a function another component is drawn with. It is read in
    its file and is on no page. Nothing outside the kit names it, no component is called so, and what an app calls does not name it. */
export const inner: Set<string> = (() => {
  const words = (texts: string[]) => new Set(texts.join("\n").match(/\b[A-Za-z_]\w*\b/g))
  const outside = words(files("examples", "templates", "site/desk", "site/desk-path", "site/desk-templates", "site/pages", "docs").filter((f) => /\.(blood|md)$/.test(f) && !f.includes("/kit/") && !f.endsWith("specimens_tests.blood")).map(read))
  const all = kitFiles.filter((f) => !/\/(theme|motion)\.blood$/.test(f)).flatMap((f) => items(f)).filter((i) => !i.name.includes("."))
  const code = kitFiles.map(read).join("\n").replace(/^\s*\/\/.*$/gm, "")
  const parts = [...read("site/desk/shown.blood").matchAll(/^priv fn show_(\w+)\(/gm)].map((m) => m[1])
  const called = (n: string) => (code.match(new RegExp(`\\b${n}\\b`, "g"))?.length ?? 0) > 1
  // Constants that one comment is over are one.
  const lead = (i: Item): Item => (i.kind === "const" && !i.doc && all.find((o) => o.kind === "const" && o.file === i.file && o.line === i.line - 1)) || i
  const top = (i: Item): Item => (lead(i) === i ? i : top(lead(i)))
  const said = new Set(all.filter((i) => outside.has(i.name)).map(top))
  const values = all.filter((i) => !said.has(top(i)) && (i.kind === "const" || (i.kind === "fn" && called(i.name) && !parts.some((p) => i.name === p || i.name.startsWith(p + "_")))))
  const out = new Set(values.map((i) => i.name))
  // A type is inner when all that names it is.
  const types = all.filter((i) => i.kind !== "fn" && i.kind !== "const" && !outside.has(i.name))
  for (let more = true; more; ) {
    more = false
    for (const t of types) if (!out.has(t.name) && !all.some((i) => i.name !== t.name && !out.has(i.name) && new RegExp(`\\b${t.name}\\b`).test(i.sig))) { out.add(t.name); more = true }
  }
  return out
})()

/** A page for every component site/desk/shown.blood draws, and one for every file of the kit that holds none of them. */
export function components(frames: Frame[], keys: Record<string, Key[]>): Page[] {
  const kit = kitFiles.flatMap((f) => items(f)).filter((i) => !inner.has(i.name.split(".")[0]))
  const fns = kit.filter((i) => i.kind === "fn" && !i.name.includes("."))
  const uses = used()
  const shown = frames.map((f) => ({ frame: f, name: f.name, own: f.name.replaceAll("-", "_"), file: "kit/" + fileOf(f.name.replaceAll("-", "_")), body: body(f.name), line: new RegExp(`^/// (.+)\\npriv fn show_${f.name.replaceAll("-", "_")}\\(`, "m").exec(read("site/desk/shown.blood"))?.[1] }))
  /** The component a function of the kit is of: of those in its file the one it is named for, else the first whose example calls it. */
  const ownerOf = (f: Item) =>
    stem(f.file) === "motion" ? "theme" : UNDER.includes(stem(f.file)) ? stem(f.file) : (shown.filter((s) => f.file === s.file && (f.name === s.own || f.name.startsWith(s.own + "_"))).sort((a, b) => b.name.length - a.name.length)[0]
      ?? shown.find((s) => s.file === f.file && new RegExp(`\\b${f.name}\\(`).test(s.body)))?.name
  // What no component claims stands with the first component of its file, or with the file.
  const home = new Map(kitFiles.map((f) => [f, HOME[f] ?? shown.find((s) => s.name === stem(f))?.name ?? fns.filter((i) => i.file === f).map(ownerOf).find(Boolean) ?? stem(f)]))
  const of = Map.groupBy(kit, (i) => (i.kind === "fn" && !i.name.includes(".") && ownerOf(i)) || home.get(i.file)!)

  for (const n of Object.keys(CALLED)) if (!of.has(n) && !shown.some((s) => s.name === n)) throw new Error(`gen/components.ts: there is no ${n} to call "${CALLED[n][0]}"`)
  return [...new Set([...shown.map((s) => s.name), ...of.keys()])].map((name) => {
    const mine = of.get(name) ?? []
    const s = shown.find((s) => s.name === name)
    const from = s?.file ?? mine[0].file
    const [title, said] = CALLED[name] ?? [name[0].toUpperCase() + name.slice(1).replaceAll("-", " ")]
    const over = /^namespace \w+\n\n((?:\/\/ .*\n)+)/.exec(read(from))?.[1].replace(/^\/\/ ?/gm, "")
    const line = said ?? (s ? s.line : first(over ?? mine.find((i) => i.doc)?.doc ?? ""))
    if (!line) throw new Error(`nothing is written over ${s ? "show_" + s.own : from}`)
    const file = "`" + from + "`"
    const blocks: Block[] = []
    // The functions an app calls for it, its own first; what they may leave out is open beside them.
    const main = mine.filter((i) => i.kind === "fn" && !i.name.includes(".") && s && (i.name === s.own || i.name.startsWith(s.own + "_"))).toSorted((a, b) => Number(b.name === s?.own) - Number(a.name === s?.own))
    const open = [...main.slice(0, 1), ...mine.filter((i) => i.kind === "struct" && main.slice(0, 1).some((m) => new RegExp(`\\b${i.name}\\b`).test(m.sig)))]
    if (s) {
      const { light, dark, nodes, lacks } = s.frame
      blocks.push({ frame: name, light: fit(light), dark: fit(dark), label: true })
      if (lacks.length) blocks.push({ prose: `Not in this picture, though in the window: ${lacks.map((l) => l.split(" has no shape")[0]).join(", ")}, which the system draws.` })
      blocks.push({ code: s.body, lang: "blood" })
      blocks.push(h("Add it"), { code: `${ADD} ${name}`, lang: "sh" }, { prose: `It is ${file} [in your app's folder](/start/components#get-them) from then on, yours to change.` })
      if (uses.has(name)) blocks.push(h("When your app keeps the value"), { code: uses.get(name)!, lang: "blood" })
      uses.delete(name)
      blocks.push(h("Keyboard"))
      blocks.push(keys[name] ? { table: { head: ["Key", "What it does"], rows: keys[name].map((k): Cell[] => [{ code: k.key }, k.does]) }, label: "Keyboard" } : { prose: "It takes no key, and Tab does not stop on it." })
      blocks.push(h("What a screen reader hears"), { code: nodes.map((n) => `${n.role} "${n.name}"${n.off ? ", disabled" : ""}${n.on ? ", on" : ""}`).join("\n") || "words alone, nothing with a role", lang: "text" })
      // What of the theme its file reads, by the names the file itself uses.
      const reads = THEME.filter((f) => mine.some((i) => i.file === from) && new RegExp(`\\bt\\.${f.name}\\b`).test(read(from)))
      blocks.push(h("Style"), { prose: `Its look is ${file}, and nothing else: change a line there and every ${title.toLowerCase()} of your app follows. [Make it yours](/style) shows how.${main.length > 1 ? `\n\nIts parts, each a function of that file: ${main.map((m) => "`" + m.name + "`").join(", ")}.` : ""}${reads.length ? "\n\nWhat it reads from [the theme](/components/theme):" : ""}` })
      if (reads.length) blocks.push({ table: { head: ["Of the theme", "What it is"], rows: reads.map((f): Cell[] => [{ code: f.name }, f.does]) }, label: "What it reads from the theme" })
    } else blocks.push({ prose: `File: ${file}. It comes with every component that needs it.` })
    if (mine.length) blocks.push(h("Reference"), listed(mine.toSorted((a, b) => Number(b.name === s?.own) - Number(a.name === s?.own) || RANK[a.kind] - RANK[b.kind]), open))
    return { path: "/components/" + name, title, ...(CALLED[name] && { code: name.replaceAll("-", "_") }), line, section: groupOf(name), blocks, from }
  }).sort((a, b) => a.title.localeCompare(b.title))
}