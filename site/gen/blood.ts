import { read } from "./files.ts"

/** One public item of a Blood file: its declaration, and what is written over it. */
export type Item = { name: string; kind: string; sig: string; doc: string; file: string; line: number }

const HEAD = /^(pub|priv)?\s*(fn|struct|enum|trait|const|type)\s+([\w.]+)/

/** Where a declaration ends: its closing brace in the first column, or its own line. */
function end(lines: string[], from: number): number {
  let depth = 0
  for (let i = from; i < lines.length; i++) {
    // What a string or a comment holds closes nothing.
    const bare = lines[i].replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)'|\/\/.*$/g, "")
    for (const c of bare) depth += "({[".includes(c) ? 1 : ")}]".includes(c) ? -1 : 0
    if (depth <= 0) return i
  }
  return lines.length - 1
}

/** The part of a function before its body. */
function signature(text: string): string {
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    if ("([".includes(text[i])) depth++
    else if (")]".includes(text[i])) depth--
    else if (text[i] === "{" && depth === 0 && !/needs $|fails $/.test(text.slice(0, i))) return text.slice(0, i).trim()
  }
  return text.trim()
}

/** Every item a file declares. */
export function items(file: string, all = false): Item[] {
  const lines = read(file).split("\n")
  return lines.flatMap((l, i) => {
    const [, vis, kind, name] = HEAD.exec(l) ?? []
    if (!name || l.startsWith(" ") || (!all && vis !== "pub")) return []
    let top = i
    while (top > 0 && lines[top - 1].startsWith("@")) top--
    const doc: string[] = []
    for (let j = top - 1; j >= 0 && lines[j].startsWith("///"); j--) doc.unshift(lines[j].replace(/^\/\/\/ ?/, ""))
    const text = lines.slice(i, end(lines, i) + 1).join("\n")
    const sig = kind === "fn" ? signature(text) : kind === "const" && text.length > 160 ? text.split(" = ")[0] : text
    return [{ name, kind, sig, doc: doc.join("\n"), file, line: i + 1 }]
  })
}

/** A part of a file: an item by its name, or what stands between "sample: name" and "end" in comments. */
export function region(file: string, name: string): { text: string; line: number } {
  const lines = read(file).split("\n")
  const mark = lines.findIndex((l) => new RegExp(`^\\s*(//|#|/\\*) sample: ${name}\\b`).test(l))
  if (mark >= 0) {
    const stop = lines.findIndex((l, i) => i > mark && /^\s*(\/\/|#|\/\*) end\b/.test(l))
    if (stop < 0) throw new Error(`${file}: the sample ${name} has no end`)
    return { text: dedent(lines.slice(mark + 1, stop)), line: mark + 2 }
  }
  const ts = new RegExp(`^export (?:default )?(?:function|const|class|type) ${name}\\b`)
  const at = lines.findIndex((l) => (HEAD.exec(l)?.[3] === name && !l.startsWith(" ")) || l === `test "${name}" {` || ts.test(l))
  if (at < 0) throw new Error(`${file} has no ${name}`)
  // A union's variants stand under it.
  if (ts.test(lines[at]) && lines[at].endsWith("=")) { let to = at; while (/^ /.test(lines[to + 1] ?? "")) to++; return { text: lines.slice(at, to + 1).join("\n"), line: at + 1 } }
  let top = at
  while (top > 0 && /^(@|\/\/\/)/.test(lines[top - 1])) top--
  return { text: lines.slice(top, end(lines, at) + 1).join("\n"), line: top + 1 }
}

export function dedent(lines: string[]): string {
  const by = Math.min(...lines.filter((l) => l.trim()).map((l) => /^ */.exec(l)![0].length))
  return lines.map((l) => l.slice(by)).join("\n").trim()
}
