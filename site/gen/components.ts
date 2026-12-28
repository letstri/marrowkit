import { items, region, type Item } from "./blood.ts"
import type { Frame, Key } from "./desk.ts"
import { read, sources } from "./files.ts"
import { h, type Block, type Cell, type Page } from "./page.ts"

const kitFiles = sources("kit")
const stem = (file: string) => file.split("/").at(-1)!.replace(/\.\w+$/, "")
const first = (text: string) => /^[\s\S]*?[.:](?=\s|$)/.exec(text.replace(/\s\([^)]*\)/g, ""))?.[0].replace(/\s+/g, " ").replace(/:$/, ".").replaceAll("`", "")

/** A public item: its declaration, and what is written over it. */
export const item = (i: Item): Block[] => [h(i.name, 3), { code: i.sig, lang: "blood", file: i.file }, ...(i.doc ? [{ prose: i.doc }] : [])]

/** What every component stands on is no one's, whoever's example calls it first. */
const UNDER = ["theme", "motion"]

/** A page for every component site/desk/shown.blood draws, and one for every file of the kit that holds none of them. */
export function components(frames: Frame[], keys: Record<string, Key[]>): Page[] {
  const kit = kitFiles.flatMap((f) => items(f))
  const fns = kit.filter((i) => i.kind === "fn" && !i.name.includes("."))
  const shown = frames.map((f) => ({ frame: f, name: f.name, own: f.name.replaceAll("-", "_"), body: region("site/desk/shown.blood", "show_" + f.name.replaceAll("-", "_")).text, line: new RegExp(`^/// (.+)\\npriv fn show_${f.name.replaceAll("-", "_")}\\(`, "m").exec(read("site/desk/shown.blood"))?.[1] }))
  /** The component a function of the kit is of: the one it is named for, else the first whose example calls it. */
  const ownerOf = (f: Item) =>
    UNDER.includes(stem(f.file)) ? stem(f.file) : (shown.filter((s) => f.name === s.own || f.name.startsWith(s.own + "_")).sort((a, b) => b.name.length - a.name.length)[0]
      ?? shown.find((s) => new RegExp(`\\b${f.name}\\(`).test(s.body)))?.name
  // What no component claims stands with the first component of its file, or with the file.
  const home = new Map(kitFiles.map((f) => [f, shown.find((s) => s.name === stem(f))?.name ?? fns.filter((i) => i.file === f).map(ownerOf).find(Boolean) ?? stem(f)]))
  const of = Map.groupBy(kit, (i) => (i.kind === "fn" && !i.name.includes(".") && ownerOf(i)) || home.get(i.file)!)

  return [...new Set([...shown.map((s) => s.name), ...of.keys()])].sort().map((name) => {
    const mine = of.get(name) ?? []
    const s = shown.find((s) => s.name === name)
    const from = mine[0]?.file ?? "kit"
    const title = name[0].toUpperCase() + name.slice(1).replaceAll("-", " ")
    const over = /^namespace \w+\n\n((?:\/\/ .*\n)+)/.exec(read(from))?.[1].replace(/^\/\/ ?/gm, "")
    const line = s ? s.line : first(over ?? mine.find((i) => i.doc)?.doc ?? "")
    if (!line) throw new Error(`nothing is written over ${s ? "show_" + s.own : from}`)
    const blocks: Block[] = [{ prose: `Layer: [Components](/layers#components). In your app: \`${from}\`. [How to add one](/install#5-add-a-component).` }]
    if (s) {
      const { light, dark, nodes, lacks } = s.frame
      blocks.push({ frame: name, light, dark, label: true })
      if (lacks.length) blocks.push({ prose: `Not in this picture, though in the window: ${lacks.map((l) => l.split(" has no shape")[0]).join(", ")}, which the system draws.` })
      blocks.push({ code: s.body.replace(/^(\/\/\/ .*\n)*priv fn show_/, "fn "), lang: "blood", file: "What draws it" }, h("Keyboard"))
      blocks.push(keys[name] ? { table: { head: ["Key", "What it does"], rows: keys[name].map((k): Cell[] => [{ code: k.key }, k.does]) }, label: "Keyboard" } : { prose: "It takes no key, and Tab does not stop on it." })
      blocks.push(h("What a screen reader is given"), { code: nodes.map((n) => `${n.role} "${n.name}"${n.off ? ", disabled" : ""}${n.on ? ", on" : ""}`).join("\n") || "words alone, nothing with a role", lang: "text" })
    }
    if (mine.length) blocks.push(h("In the kit"), ...mine.flatMap(item))
    return { path: "/components/" + name, title, line, section: "Components", blocks, from }
  })
}