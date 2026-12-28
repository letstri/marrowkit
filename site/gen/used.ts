import { dedent } from "./blood.ts"
import { read } from "./files.ts"

const FILE = "site/desk/used.blood"

/** What an app writes to use each component that has something to keep: its lines at every place of an app, as one listing. */
export function used(): Map<string, string> {
  const parts = new Map<string, Map<string, string[]>>()
  let at = "", names: string[] = [], lines: string[] = []
  const close = () => {
    for (const n of names) { const of = parts.get(n) ?? parts.set(n, new Map()).get(n)!; of.set(at, [...(of.get(at) ?? []), dedent(lines)]) }
    names = []; lines = []
  }
  for (const l of read(FILE).split("\n")) {
    const mark = /^\s*\/\/ (at|in|end)(?:: (.*))?$/.exec(l)
    if (!mark) { lines.push(l); continue }
    close()
    if (mark[1] === "at") at = mark[2]
    if (mark[1] === "in") names = mark[2].split(", ")
  }
  if (names.length) throw new Error(`${FILE}: ${names} has no end`)
  return new Map([...parts].map(([name, of]) => [name, [...of].map(([place, texts]) => {
    const text = texts.join("\n").replace(/\bUmsg\b/g, "Msg").replace(/\bpriv /g, "")
    // Where the page's root stack and its column are, for what names them.
    const bare = text.replace(/"[^"]*"/g, ""), page = /[( ]page[,.)]/.test(bare), root = /[( ]root[,.)]/.test(bare)
    return `// ${place}\n${root && !page ? 'let root = ui.key("root")\n' : ""}${page ? `${root ? 'let root = ui.key("root")\n' : ""}let page = ui.key("root").child("page")\n` : ""}${text}`
  }).join("\n\n")]))
}
