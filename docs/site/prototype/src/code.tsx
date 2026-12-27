// Code as ink on paper: three inks and one weight carry it, no palette. In the real site the
// tokens come from the build (Blood's own lexer for Blood); here a few rules stand in.
const KEYWORDS = new Set("pub fn let mut move if else for in match return namespace priv struct enum impl const import from export function type default as is true false null undefined new class".split(" "))
const RULE = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/gm

export function Tokens({ text }: { text: string }) {
  const out: React.ReactNode[] = []
  let i = 0
  for (const m of text.matchAll(RULE)) {
    const [all, comment, string, number, word] = m
    const next = text[(m.index ?? 0) + all.length]
    const cls = comment ? "c" : string ? "s" : number ? "s" : word ? (KEYWORDS.has(word) ? "k" : next === "(" || next === "<" && /^[a-z]/.test(word) ? "f" : /^[A-Z]/.test(word) ? "t" : "") : ""
    out.push(cls ? <span key={i++} className={cls}>{all}</span> : all)
  }
  return <>{out}</>
}

/** A block of code with its file's name over it. */
export function Code({ text, file, lines }: { text: string; file?: string; lines?: string }) {
  return (
    <figure className="code">
      {file && <figcaption><span className="file">{file}</span>{lines && <span className="where">{lines}</span>}</figcaption>}
      <pre tabIndex={0}><code>{text.split("\n").map((l, i) => <span key={i} className="l"><Tokens text={l} />{"\n"}</span>)}</code></pre>
    </figure>
  )
}
