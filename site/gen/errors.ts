import { dedent } from "./blood.ts"
import { files, read } from "./files.ts"
import { h, type Block } from "./page.ts"

// Everything marrow refuses: the words are the compiler's own, found where it says them; the example of
// each is the test that asserts it.

/** A string of Blood from its opening quote, what it works out left as a gap. */
function text(src: string, at: number): { words: string[]; end: number } {
  const words = [""]
  let i = at + 1
  for (; src[i] !== '"'; i++) {
    if (src[i] === "\\") words[words.length - 1] += src[++i]
    else if (src[i] === "$" && src[i + 1] === "$") { words[words.length - 1] += "$"; i++ }
    else if (src[i] === "$" && src[i + 1] === "{") {
      let depth = 1
      for (i += 2; depth; i++) if (src[i] === '"') i = text(src, i).end; else depth += src[i] === "{" ? 1 : src[i] === "}" ? -1 : 0
      i--
      words.push("")
    } else if (src[i] === "$" && /\w/.test(src[i + 1])) { while (/\w/.test(src[i + 1])) i++; words.push("") } else words[words.length - 1] += src[i]
  }
  return { words, end: i }
}

type Said = { what: string[]; cure: string[]; file: string }

/** Each place a refusal is made: a `what` and a `cure`, or the last two of `fault_at` and `File.fault`. */
function made(): Said[] {
  const out: Said[] = []
  for (const file of files("compiler").filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood"))) {
    const src = read(file)
    for (const m of src.matchAll(/what: (?=")|(?:fault_at|\.fault)\((?!path: str|f: File)/g)) {
      const strings: string[][] = []
      let depth = 0
      for (let i = m.index + m[0].length; i < src.length; i++) {
        if (src[i] === '"') { const t = text(src, i); strings.push(t.words); i = t.end } else if ("({".includes(src[i])) depth++
        else if (")}".includes(src[i]) && --depth < 0) break
        else if (src[i] === "\n") break
      }
      if (strings.length >= 2) out.push({ what: strings[0], cure: strings[1], file })
    }
  }
  return out
}

/** What the tests have marrow say, with the source line it is about where the test has it. */
function asserted(): { said: string; source?: string }[] {
  const out: { said: string; source?: string }[] = []
  for (const file of files("compiler").filter((f) => f.endsWith("_tests.blood"))) {
    const src = read(file)
    const bad = /REFUSED: str = r##"([\s\S]*?)"##/.exec(src)?.[1].split("\n")
    // `at` is a test's own fault, for the order they are said in.
    for (const m of src.replace(/^.*refusal\(\[at\(.*$/gm, "").matchAll(/(?:^|["\n])((?:[\w./]+\.(?:blood|marrow):)?)(\d+): ([^\n]+)/gm)) {
      const said = m[3].replace(/(?<!\\)"[,)\]]*,?$/, "").replace(/\\"/g, '"').replaceAll("$$", "$").replace(/\\n.*$/, "")
      if (said.includes(": ")) out.push({ said, ...(m[1] === "app/s.blood:" && bad && { source: whole(bad, Number(m[2]) - 1) }) })
    }
  }
  return out
}

/** The line of a call and those it goes on to, until its brackets are closed. */
function whole(lines: string[], from: number): string {
  let to = from
  const open = () => { const t = lines.slice(from, to + 1).join("\n"); return t.split("(").length > t.split(")").length }
  while (open() && to + 1 < lines.length) to++
  return dedent(lines.slice(from, to + 1))
}

const fits = (words: string[], said: string) => new RegExp("^" + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\S]*") + "$").test(said)
/** Where a line's cause ends and its cure begins, when it is this refusal's. */
function split(said: string, s: Said): number {
  for (let i = said.indexOf(": "); i >= 0; i = said.indexOf(": ", i + 1)) if (fits(s.what, said.slice(0, i))) return i
  return -1
}
const gap = (words: string[]) => words.join("…")
const heads: Record<string, string> = {
  view: "In a screen", value: "In what a screen shows", call: "In a call of the kit", contract: "In the contract and the routes file",
  types: "In a core's types", bind: "In a core", tokens: "In a theme", read: "In any source", lex: "In any source", main: "In the command",
}

/** The page's entries, and what a test has marrow say that is no entry. */
export function errors(): { blocks: Block[]; wrong: string[]; count: number; fixed: Map<string, string[]> } {
  const tests = asserted()
  const used = new Set<object>()
  const seen = new Set<string>()
  const out: Block[] = []
  // The words of each that are the same whatever it is about, for the search.
  const fixed = new Map<string, string[]>()
  for (const [head, says] of Map.groupBy(made(), (s) => heads[s.file.slice("compiler/".length, -".blood".length)] ?? "Elsewhere")) {
    out.push(h(head))
    for (const s of says) {
      const hits = tests.flatMap((t) => { const cut = split(t.said, s); return cut < 0 ? [] : [{ ...t, cut, t }] })
      hits.forEach((t) => used.add(t.t))
      const as = hits.find((t) => t.source) ?? hits[0]
      const [what, cure] = as ? [as.said.slice(0, as.cut), as.said.slice(as.cut + 2) || gap(s.cure)] : [gap(s.what), gap(s.cure)]
      if (seen.has(what + cure)) continue
      seen.add(what + cure)
      fixed.set(what, s.what)
      out.push(h(what, 3), ...(as?.source ? [{ code: as.source, lang: "blood" }] : []), { prose: "What to do: " + cure + "." })
    }
  }
  return { blocks: out, fixed, count: seen.size, wrong: tests.filter((t) => !used.has(t)).map((t) => `a test of the compiler has marrow say "${t.said}", and /compiler/errors has no such entry`) }
}
