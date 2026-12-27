import { registryName } from "./address.ts"
import { items, region, type Item } from "./blood.ts"
import { files, read, there } from "./files.ts"
import type { Keys } from "./keys.ts"
import { h, type Block, type Cell, type Page } from "./page.ts"
import type { Shown } from "../src/desk.ts"

export type Component = { name: string; title: string; description: string; file?: string }
export type Traced = { line: number; call: string; component: string; module: string; name: (string | null)[]; tsx: string }
type Call = { name: string; component: string; params: { name: string; to: string; kind: string }[] }

const registry = JSON.parse(read("registry.json")) as { items: { name: string; type: string; title: string; description: string; files: { path: string }[] }[] }
const kitFiles = files("desktop/kit").filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood"))
const stem = (file: string) => file.split("/").at(-1)!.replace(/\.\w+$/, "")

/** The contract, a component's functions under the module it is imported from. */
function contract(): Map<string, Call[]> {
  const out = new Map<string, Call[]>()
  let [component, module] = ["", ""]
  for (const l of read("web/contract.marrow").split("\n")) {
    if (!l.trim() || l.trimStart().startsWith("//") || l.startsWith("format")) continue
    const head = /^(\S.*?) {2}@\/components\/ui\/([\w-]+)/.exec(l)
    if (head) { [, component, module] = head; continue }
    const [, name, inside] = /^ +(\w+)\((.*)\)$/.exec(l) ?? []
    if (!name) throw new Error(`web/contract.marrow: "${l}" is not read by the site`)
    const params = inside.split(", ").map((p) => { const [, own, to = "", kind = ""] = /^(\w+)(?: as (\S+?))?(?:: (\w+))?$/.exec(p) ?? []; return { name: own, to, kind } })
    out.set(module, [...(out.get(module) ?? []), { name, component: component.split(" > ").at(-1)!.replace(/\(.*/, ""), params }])
  }
  return out
}

/** What each kind of the contract writes. The build fails when the contract has one that is not here. */
const KINDS: Record<string, string> = {
  "": "as it is", enum: "the variant's name in lower case", check: "true, false or \"indeterminate\"", name: "the name a screen reader says; it may not be empty",
  press: "a handler and disabled, or a link", change: "a handler and disabled", chosen: "one of several, picked or not", send: "a handler given the text", enter: "a handler for Enter",
}

/** A function's parameters and their types, from its declaration. */
export function params(sig: string): Map<string, string> {
  const out = new Map<string, string>()
  const from = sig.indexOf("(")
  let [depth, start] = [0, from + 1]
  const add = (to: number) => { const [, name, type] = /^\s*(?:mut |move )?(\w+): ([\s\S]+)$/.exec(sig.slice(start, to)) ?? []; if (name) out.set(name, type.trim()); start = to + 1 }
  for (let i = from; i < sig.length; i++) {
    const c = sig[i]
    if ("([<{".includes(c)) depth++
    else if (")]}".includes(c) || (c === ">" && sig[i - 1] !== "-")) depth--
    if ((c === "," && depth === 1) || depth === 0) add(i)
    if (depth === 0) break
  }
  return out
}

const table = (head: string[], rows: Cell[][], label: string): Block => ({ table: { head, rows }, label })
const code = (c: string): Cell => ({ code: c })
const list = (names: string[]) => names.map((n) => "`" + n + "`").join(", ")

/** A public item: what it is, and what is written over it. */
export function item(i: Item): Block[] {
  return [h(i.name, 3), { code: i.sig, lang: "blood", file: i.file, line: i.line }, ...(i.doc ? [{ prose: i.doc }] : [])]
}

export type Frames = Record<string, { light: Shown; dark: Shown }>

export async function components(frames: Frames, trace: Traced[]): Promise<{ list: Component[]; pages: Page[] }> {
  const calls = contract()
  const kit = kitFiles.flatMap((f) => items(f))
  const fns = kit.filter((i) => i.kind === "fn" && !i.name.includes("."))
  const web = registry.items.filter((i) => i.type === "registry:ui")
  const stems = web.map((i) => ({ name: i.name, own: [i.name.replaceAll("-", "_"), i.name.replace(/(er|s)$/, "")] }))
  /** The web component a function of the kit is: by the contract, else by its name. */
  const ownerOf = (f: Item) =>
    [...calls].find(([, cs]) => cs.some((c) => c.name === f.name))?.[0] ??
    stems.filter((s) => s.own.some((o) => f.name === o || f.name.startsWith(o + "_"))).sort((a, b) => b.name.length - a.name.length)[0]?.name
  const owned = Map.groupBy(fns, ownerOf)
  // A file of the kit with none of the web's components in it has a page of its own, and so has one with a frame of its own.
  const alone = kitFiles.filter((f) => !web.some((w) => w.name === stem(f)) && (frames[stem(f)] || !fns.some((i) => i.file === f && ownerOf(i))))
  const all: Component[] = [
    ...web.map((i) => ({ name: i.name, title: i.title, description: i.description, file: i.files[0].path })),
    ...alone.map((f) => ({ name: stem(f), title: stem(f)[0].toUpperCase() + stem(f).slice(1), description: about(f) })),
  ].sort((a, b) => a.title.localeCompare(b.title))

  const pages = await Promise.all(all.map(async (c): Promise<Page> => {
    const file = c.file
    const mine = calls.get(c.name) ?? []
    const own = file ? (owned.get(c.name) ?? []) : kit.filter((i) => stem(i.file) === c.name && (i.kind !== "fn" || !ownerOf(i)))
    // What no component claims stands with the first component of its file.
    const firsts = file ? [...new Set(own.map((i) => i.file))].filter((f) => !alone.includes(f) && ownerOf(fns.find((i) => i.file === f && ownerOf(i))!) === c.name) : []
    const rest = kit.filter((i) => firsts.includes(i.file) && !(i.kind === "fn" && !i.name.includes(".") && ownerOf(i)))
    const source = file ? read(file) : ""
    const used = trace.find((t) => t.module.endsWith("/" + c.name))
    const frame = frames[c.name]
    const example = `web/gallery/src/examples/${c.name}.tsx`
    if (file && !there(example)) throw new Error(`${c.name} has no example: ${example}`)
    const primitive = /@ui-sdk\/react\/([\w-]+)/.exec(source)?.[1]
    const kitOf = [...new Set(own.map((i) => `kit/${stem(i.file)}.blood`))]
    const b: Block[] = [{ facts: [
      ["Web", file ? `${file.split("/").at(-1)}, ${source.trimEnd().split("\n").length} lines${primitive ? `, on UI SDK's ${primitive}` : ""}` : "not there yet"],
      ["Desktop", kitOf.join(", ") || "not in the kit yet"],
      ["In a shared screen", mine.length ? "yes" : "no"],
    ] }]
    if (file || frame) b.push({ pair: { name: c.name, web: Boolean(file), ...(frame && { desktop: { light: frame.light.html, dark: frame.dark.html } }) } })
    if (file) b.push({ code: read(example).trimEnd(), lang: "tsx", file: example })
    if (frame) b.push({ code: region("site/desk/shown.blood", "show_" + c.name.replaceAll("-", "_")).text.replace(/^priv fn show_/, "fn "), lang: "blood", file: "The desktop's example" })

    b.push(h("Install"))
    if (file) b.push({ code: `npx shadcn@latest add ${registryName}/${c.name}`, lang: "sh" })
    if (kitOf.length) b.push({ prose: `On the desktop it comes with the kit you copy: ${list(kitOf)}.` })

    if (mine.length) {
      b.push(h("Parameters"), { prose: "One line of `web/contract.marrow` says what each parameter of the kit's function is on the web. `marrow check-contract` fails when the line and either side disagree." })
      for (const call of mine) {
        const f = kit.find((i) => i.name === call.name)
        if (!f) throw new Error(`web/contract.marrow names ${call.name}, which the kit has not`)
        const types = params(f.sig)
        b.push(h(call.name, 3), ...(f.doc ? [{ prose: f.doc }] : []), table(["In Blood", "Type", `On <${call.component}>`, "How it is written"], call.params.map((p) => {
          if (!(p.kind in KINDS)) throw new Error(`web/contract.marrow has the kind ${p.kind}, which gen/components.ts does not explain`)
          const how = !p.to ? "the desktop's own" : p.to === "nothing" ? "nothing there is like it: a shared screen leaves it empty" : p.to === "ignored" ? "the web decides it by itself" : p.to === "children" ? "what stands between the tags" : KINDS[p.kind]
          return [code(p.name), code(types.get(p.name) ?? ""), p.to && p.to !== "nothing" && p.to !== "ignored" ? code(p.to) : "", how]
        }), `Parameters of ${call.name}`))
      }
    }
    if (file) {
      const exported = /export \{([^}]*)\}/.exec(source)![1].split(",").map((n) => n.trim()).filter(Boolean)
      const doc = [...source.matchAll(/\/\*\* ((?:(?!\*\/)[\s\S])*?) \*\/\n(?:function|const) (\w+)/g)].filter(([, , n]) => exported.includes(n))
      const props = source.split("\n").filter((l) => /^type \w*Props\b/.test(l)).join("\n")
      b.push(h("On the web"), { prose: `The file gives ${list(exported)}.` }, ...doc.map(([, words, n]) => ({ prose: `\`${n}\`: ${words.replace(/\s*\n\s*/g, " ")}` })), ...(props ? [{ code: props, lang: "tsx", file }] : []))
    }

    b.push(h("Keyboard"))
    if (there(`site/keys/${c.name}.ts`)) {
      const { default: rows } = (await import(new URL(`../keys/${c.name}.ts`, import.meta.url).href)) as { default: Keys }
      b.push(table(["Key", ...(frame ? ["Desktop"] : []), ...(file ? ["Web"] : [])], rows.map((r) => [code(r.key), ...(frame ? [r.desktop?.does ?? ""] : []), ...(file ? [r.web?.does ?? ""] : [])]), "Keyboard"))
    } else b.push({ prose: "It takes no key, and Tab does not stop on it." })

    if (file || frame) {
      const aria = `site/tests/components.spec.ts-snapshots/${c.name}.aria.yml`
      const heard = file && there(aria) ? read(aria).trimEnd() : ""
      const desk = frame?.light.nodes ?? []
      b.push(h("What a screen reader is given"))
      if (frame) b.push({ code: desk.map((n) => `- ${n.role} "${n.name}"${n.off ? " [disabled]" : ""}${n.on ? " [checked]" : ""}`).join("\n") || "words alone, nothing with a role", lang: "text", file: "The desktop's tree" })
      if (file) b.push({ code: heard || "not recorded yet", lang: "yaml", file: "The web's tree" })
      // What only the web's tree has, by name: a difference to know, or to mend.
      const names = [...heard.matchAll(/^\s*- (button|checkbox|switch|radio|tab|textbox|progressbar) "([^"]+)"/gm)].map((m) => [m[1], m[2]])
      const missing = frame ? names.filter(([, n]) => !desk.some((d) => d.name === n || d.name.startsWith(n + ","))) : []
      if (missing.length) b.push({ prose: `Only the web's tree has ${missing.map(([r, n]) => `the ${r} "${n}"`).join(", ")}.` })
    }

    if (used) b.push(h("In a shared screen"), { prose: "A line of the tasks example, and what `marrow` writes from it." },
      { code: read("examples/tasks/app/screens.blood").split("\n")[used.line - 1].trim(), lang: "blood", file: "examples/tasks/app/screens.blood", line: used.line }, { code: used.tsx, lang: "tsx" })

    if (file) {
      const look = /^const look[^=]* = \{\n([\s\S]*?)^\}/m.exec(source)?.[1] ?? ""
      const keys = (name: string) => [...(new RegExp(`^  ${name}: \\{([\\s\\S]*?)^  \\}`, "m").exec(look)?.[1] ?? "").matchAll(/^ {4}"?([\w-]+)"?:/gm)].map((m) => m[1])
      const slots = [...new Set([...source.matchAll(/data-[\w-]+(?==["{])/g)].map((m) => m[0]))]
      b.push(h("Its look"), { prose: "The look is the object `look` at the top of the file, and the file is yours." })
      const facts = ([["Variants", keys("variant")], ["Sizes", keys("size")], ["Set on the element for CSS to select", slots]] as [string, string[]][]).filter(([, v]) => v.length).map(([k, v]): [string, string] => [k, v.join(", ")])
      if (facts.length) b.push({ facts })
      b.push({ fold: `The whole of ${file}`, inside: { code: source.trimEnd(), lang: "tsx", file } })
    }
    const inKit = [...own.filter((f) => !mine.some((m) => m.name === f.name)), ...rest]
    if (inKit.length) b.push(h("In the kit"), ...inKit.flatMap(item))
    return { path: "/components/" + c.name, title: c.title, line: c.description, section: "Components", blocks: b, from: file ?? `desktop/kit/${c.name}.blood` }
  }))
  return { list: all, pages }
}

/** A kit file's own first words: the comment under its namespace, else over its first item. */
function about(file: string): string {
  const text = /^namespace \w+\n\n((?:\/\/ .*\n)+)/.exec(read(file))?.[1].replace(/^\/\/ ?/gm, "") ?? items(file).find((i) => i.doc)?.doc ?? ""
  const plain = text.replace(/\s\([^)]*\)/g, "")
  return /^[\s\S]*?[.:](?=\s|$)/.exec(plain)?.[0].replace(/\s+/g, " ").replace(/:$/, ".") ?? "A part of the desktop's kit."
}
