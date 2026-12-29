import { dirname, join, normalize } from "node:path"
import { dedent, region } from "./blood.ts"
import { files, home, read, there } from "./files.ts"
import { figure } from "./figures.ts"
import { slug, type Block, type Page } from "./page.ts"

// The pages a person writes: site/pages. A page's code is a part of a file the gate compiles or runs,
// its numbers are measured, and what a document of the repository says already is taken from it:
//
//   ```blood file=<path> region=<name>     an item of the file, or what "sample: name" marks there
//   ```blood file=<path> line="<start>"     the line of it that starts so; to="<start>" goes on to another, until="<start>" to before it
//   ```blood file=<path> fence="<start>"    the fence of a document that starts so
//   ```sh typed=step                       a command proof/install.ts runs; name="<file>" is over it, fold="<name>" shuts a long one,
//                                          add="<start>" marks the line a reader puts in
//   {{figure name}}                         a number of gen/figures.ts
//   {{include <path>#<heading>}}            what a document says under a heading
//   {{<name>}}                              what gen/index.ts makes: every component, a frame of one
//   {{columns}} .. {{end}}                  side by side, a column a ### heading

/** A fence may hold typed text only when it is one of these. proof/install.ts runs every "step" of the install page and
    holds what they make to every "made", and puts the marked line of an "add" where it stands; a "once" is shown and not run, since it needs a person's account. */
const TYPED = ["tree", "step", "made", "add", "once"]
/** Which page a document of the repository is, for the links between them. */
const pageOf = (path: string) => {
  const pkg = /^(\w+)(\/README\.md)?$/.exec(path)?.[1]
  if (pkg && pkg !== "kit" && pkg !== "examples" && pkg !== "seal" && there(`${pkg}/README.md`)) return "/packages/" + pkg
  return ({ "kit/README.md": "/guides/your-components", kit: "/components", "README.md": "/install", "docs/GITHUB.md": "/guides/github", "docs/SHIPPING.md": "/guides/signing" } as Record<string, string>)[path]
}

/** A document's links, made to work from a page of the site, one to the site itself too. One to a file that is no page is its words alone. */
export function relink(text: string, from: string): string {
  return text.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (whole, words: string, to: string) => {
    if (to.startsWith(home + "/")) return `[${words}](${to.slice(home.length)})`
    if (/^(https?:|\/)/.test(to)) return whole
    const [path] = to.split("#")
    if (!path) return words
    const at = normalize(join(dirname(from), path)).replace(/\/$/, "")
    if (!there(at)) throw new Error(`${from}: its link to ${to} leads nowhere`)
    const page = pageOf(at)
    return page ? `[${words}](${page})` : words
  })
}

/** What a document says under a heading, without the heading; the whole of it, but its title, with none. */
export function section(path: string, heading?: string): string {
  const lines = read(path).split("\n")
  let from = lines.findIndex((l) => (heading ? new RegExp("^#+ ").test(l) && l.replace(/^#+ /, "") === heading : l.startsWith("# ")))
  if (from < 0) throw new Error(`${path} has no heading "${heading}"`)
  const level = /^#+/.exec(lines[from])![0].length
  let fenced = false
  let to = ++from
  for (; to < lines.length; to++) {
    if (lines[to].startsWith("```")) fenced = !fenced
    if (!fenced && heading && new RegExp(`^#{1,${level}} `).test(lines[to])) break
  }
  // What a document points at above a part is not above it on a page.
  return lines.slice(from, to).join("\n").trim().replaceAll(" (above)", "")
}

/** The lines of a file from the one that starts so to the one that starts as `to` does ("" is the next empty line); one line with no `to`. */
function line(file: string, start: string, to?: string, until = false) {
  const all = read(file).split("\n")
  const at = all.findIndex((l) => l.trimStart().startsWith(start))
  if (at < 0) throw new Error(`no line of ${file} starts with ${start}`)
  let end = at
  if (to !== undefined) while (to ? !all[++end].trimStart().startsWith(to) : all[end + 1]?.trim()) { if (to ? end + 1 >= all.length : ++end >= all.length) throw new Error(`${file}: nothing after ${start} starts with ${to}`) }
  return { text: dedent(all.slice(at, until ? end : end + 1)).trimEnd(), line: at + 1 }
}

/** The fence of a document that starts with a line. */
function fenced(file: string, start: string) {
  const all = read(file).split("\n")
  const open = all.findIndex((l, i) => l.startsWith("```") && all[i + 1]?.startsWith(start))
  if (open < 0) throw new Error(`no fence of ${file} starts with ${start}`)
  return { text: all.slice(open + 1, all.indexOf("```", open + 1)).join("\n"), line: open + 2 }
}

/** Text cut where its fences and headings are. What is between them is not read: gen/draw.ts draws it. */
export function blocks(text: string, from: string, given = false): Block[] {
  const out: Block[] = []
  let prose: string[] = []
  const flush = () => { const t = prose.join("\n").trim(); prose = []; if (t) out.push({ prose: t }) }
  const lines = text.split("\n")
  for (let i = 0; i < lines.length; i++) {
    const open = /^(`{3,})(\w*) *(.*)$/.exec(lines[i])
    const head = /^(#{2,6}) (.*)$/.exec(lines[i])
    if (open) {
      flush()
      const start = i + 1
      while (lines[++i] !== open[1]) if (i >= lines.length) throw new Error(`${from}: a fence never ends`)
      const typed = lines.slice(start, i).join("\n")
      const at = Object.fromEntries([...open[3].matchAll(/(\w+)=(?:"([^"]*)"|'([^']*)'|(\S+))/g)].map((m) => [m[1], m[2] ?? m[3] ?? m[4]]))
      const lang = open[2] || "text"
      if (at.file) {
        if (typed) throw new Error(`${from}: a fence that names ${at.file} holds typed code`)
        if (!there(at.file)) throw new Error(`${from}: there is no ${at.file}`)
        const part = at.region ? region(at.file, at.region) : at.line ? line(at.file, at.line, at.to ?? at.until, Boolean(at.until)) : at.fence ? fenced(at.file, at.fence) : { text: read(at.file).trimEnd(), line: 1 }
        out.push({ code: part.text, lang, file: at.file })
      } else {
        if (!given && !TYPED.includes(at.typed)) throw new Error(`${from}: a fence holds typed code: name a file (file=, region=), or typed=${TYPED.join(" or typed=")}`)
        out.push({ code: typed, lang, ...(at.name && { file: at.name }), ...(at.fold && { fold: at.fold }), ...(at.add && { add: at.add }) })
      }
    } else if (head) {
      flush()
      out.push({ h: head[1].length === 2 ? 2 : 3, text: head[2].replaceAll("`", ""), id: slug(head[2]) })
    } else prose.push(lines[i])
  }
  flush()
  return out
}

/** Every page in site/pages, in the order its head gives. */
export function written(parts: Record<string, () => Block[]>): Page[] {
  return files("site/pages").filter((f) => f.endsWith(".md")).map((from) => {
    const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(from)) ?? []
    if (!head) throw new Error(`${from} has no head`)
    const said = Object.fromEntries(head.split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]))
    for (const k of ["title", "line", "section", "order"]) if (!said[k]) throw new Error(`${from}: its head has no ${k}`)
    const path = from.slice("site/pages".length, -3).replace(/\/index$/, "") || "/"
    const out: Block[] = []
    let mine: string[] = []
    let aside = 0
    const flush = () => { out.push(...blocks(mine.join("\n").replace(/\{\{figure (\S+)\}\}/g, (_, n: string) => figure(n)), from)); mine = [] }
    for (const l of body.split("\n")) {
      const part = /^\{\{((?!include )[\w -]+)\}\}$/.exec(l)?.[1]
      if (part === "columns") { flush(); aside = out.length; continue }
      if (part === "end") {
        flush()
        const inside = out.splice(aside)
        out.push({ columns: inside.reduce<Block[][]>((c, b) => { if ("h" in b) c.push([b]); else c.at(-1)!.push(b); return c }, []) })
        continue
      }
      if (part) {
        if (!parts[part]) throw new Error(`${from}: there is no {{${part}}}`)
        flush()
        out.push(...parts[part]())
        continue
      }
      const take = /^\{\{include ([^#}]+)(?:#(.*))?\}\}$/.exec(l)
      if (!take) { mine.push(l); continue }
      flush()
      out.push(...blocks(relink(section(take[1], take[2]), take[1]), take[1], true))
    }
    flush()
    return { order: Number(said.order), path, title: said.title, code: said.code, line: said.line, section: said.section, blocks: out, from }
  }).sort((a, b) => a.order - b.order).map(({ order: _, ...p }) => p)
}