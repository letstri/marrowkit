import { dedent, items, region, type Item } from "./blood.ts"
import type { Frame, Key } from "./desk.ts"
import { read, sources } from "./files.ts"
import { used } from "./used.ts"
import { h, type Block, type Cell, type Page } from "./page.ts"
import { first, listed } from "./reference.ts"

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
  motion: ["Animation", "What moves in the components, how fast, and what Reduce Motion stops."], icon: ["Icons"], row: ["List row"], preview: ["Small table"], attachment: ["File or picture"], shortcut: ["Shortcut field"], suspense: ["Suspense", "What stands in the place of something still coming, and what is shown when it fails."],
  "tab-strip": ["Tabs of documents"], theme: ["Colours and themes", "Every colour, size and font the components use, in dark and light, and how to change one."], toaster: ["Toasts"], viewer: ["Image viewer"], "virtual-list": ["Very long list"],
}

/** What is no component, and what every component is made with. */
const FOUNDATIONS = ["theme", "motion", "icon"]
/** What every component stands on is no one's, whoever's example calls it first. */
const UNDER = ["theme", "motion"]
/** Which of a file's components what is of none of them stands with, where it is not the first. */
const HOME: Record<string, string> = { "kit/panel.blood": "popover", "kit/toast.blood": "toaster" }

// A file with nothing public is only for the other components.
const kitFiles = sources("kit").filter((f) => items(f).length)

/** A page for every component site/desk/shown.blood draws, and one for every file of the kit that holds none of them. */
export function components(frames: Frame[], keys: Record<string, Key[]>): Page[] {
  const kit = kitFiles.flatMap((f) => items(f))
  const fns = kit.filter((i) => i.kind === "fn" && !i.name.includes("."))
  const uses = used()
  const shown = frames.map((f) => ({ frame: f, name: f.name, own: f.name.replaceAll("-", "_"), body: body(f.name), line: new RegExp(`^/// (.+)\\npriv fn show_${f.name.replaceAll("-", "_")}\\(`, "m").exec(read("site/desk/shown.blood"))?.[1] }))
  /** The component a function of the kit is of: the one it is named for, else the first whose example calls it. */
  const ownerOf = (f: Item) =>
    UNDER.includes(stem(f.file)) ? stem(f.file) : (shown.filter((s) => f.name === s.own || f.name.startsWith(s.own + "_")).sort((a, b) => b.name.length - a.name.length)[0]
      ?? shown.find((s) => new RegExp(`\\b${f.name}\\(`).test(s.body)))?.name
  // What no component claims stands with the first component of its file, or with the file.
  const home = new Map(kitFiles.map((f) => [f, HOME[f] ?? shown.find((s) => s.name === stem(f))?.name ?? fns.filter((i) => i.file === f).map(ownerOf).find(Boolean) ?? stem(f)]))
  const of = Map.groupBy(kit, (i) => (i.kind === "fn" && !i.name.includes(".") && ownerOf(i)) || home.get(i.file)!)

  for (const n of Object.keys(CALLED)) if (!of.has(n) && !shown.some((s) => s.name === n)) throw new Error(`gen/components.ts: there is no ${n} to call "${CALLED[n][0]}"`)
  return [...new Set([...shown.map((s) => s.name), ...of.keys()])].map((name) => {
    const mine = of.get(name) ?? []
    const s = shown.find((s) => s.name === name)
    const from = mine[0]?.file ?? "kit"
    const [title, said] = CALLED[name] ?? [name[0].toUpperCase() + name.slice(1).replaceAll("-", " ")]
    const over = /^namespace \w+\n\n((?:\/\/ .*\n)+)/.exec(read(from))?.[1].replace(/^\/\/ ?/gm, "")
    const line = said ?? (s ? s.line : first(over ?? mine.find((i) => i.doc)?.doc ?? ""))
    if (!line) throw new Error(`nothing is written over ${s ? "show_" + s.own : from}`)
    const blocks: Block[] = s ? [{ prose: `[In your app's folder](/start/components#get-them), as \`${from}\`:` }, { code: `marrow add ${name}`, lang: "sh" }] : [{ prose: `File: \`${from}\`. It comes with every component that needs it.` }]
    if (s) {
      const { light, dark, nodes, lacks } = s.frame
      blocks.push({ frame: name, light, dark, label: true })
      if (lacks.length) blocks.push({ prose: `Not in this picture, though in the window: ${lacks.map((l) => l.split(" has no shape")[0]).join(", ")}, which the system draws.` })
      blocks.push(h("In your app"), { code: s.body, lang: "blood" })
      if (uses.has(name)) blocks.push(h("When your app keeps the value"), { code: uses.get(name)!, lang: "blood" })
      uses.delete(name)
      blocks.push(h("Keyboard"))
      blocks.push(keys[name] ? { table: { head: ["Key", "What it does"], rows: keys[name].map((k): Cell[] => [{ code: k.key }, k.does]) }, label: "Keyboard" } : { prose: "It takes no key, and Tab does not stop on it." })
      blocks.push(h("What a screen reader is given"), { code: nodes.map((n) => `${n.role} "${n.name}"${n.off ? ", disabled" : ""}${n.on ? ", on" : ""}`).join("\n") || "words alone, nothing with a role", lang: "text" })
    }
    if (mine.length) blocks.push(h("Reference"), listed(mine.toSorted((a, b) => Number(b.name === s?.own) - Number(a.name === s?.own) || RANK[a.kind] - RANK[b.kind])))
    return { path: "/components/" + name, title, ...(CALLED[name] && { code: name.replaceAll("-", "_") }), line, section: FOUNDATIONS.includes(name) ? "Foundations" : "Components", blocks, from }
  }).sort((a, b) => a.title.localeCompare(b.title))
}