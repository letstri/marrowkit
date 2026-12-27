import { Link, useNavigate } from "@tanstack/react-router"
import { Suspense, lazy, useRef, useState, type ComponentType, type MouseEvent } from "react"
import type { Drawn, DrawnCode } from "../gen/draw.ts"
import type { Cell } from "../gen/page.ts"

/** The blocks of a page, in order. */
export function Blocks({ blocks }: { blocks: Drawn[] }) {
  const go = useNavigate()
  // A link in the written text goes as the Router's own do.
  const follow = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.("a")
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.origin !== location.origin || /\.\w+$|^\/play/.test(a.pathname) || (a.pathname === location.pathname && a.hash)) return
    e.preventDefault()
    void go({ href: a.pathname + a.hash })
  }
  return <div className="blocks" onClick={follow}>{blocks.map((b, i) => <One key={i} b={b} />)}</div>
}

const raw = (html: string) => ({ dangerouslySetInnerHTML: { __html: html } })

function One({ b }: { b: Drawn }) {
  if ("h" in b) { const H = b.h === 2 ? "h2" : "h3"; return <H id={b.id}><a className="anchor" href={"#" + b.id}>{b.text}</a></H> }
  if ("html" in b) return <div className="prose" {...raw(b.html)} />
  if ("code" in b) return <Code {...b} />
  if ("fold" in b) return <details><summary>{b.fold}</summary><Code {...b.inside} /></details>
  if ("columns" in b) return <div className="two">{b.columns.map((c, i) => <div key={i}>{c.map((x, j) => <One key={j} b={x} />)}</div>)}</div>
  if ("facts" in b) return <dl className="facts">{b.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  if ("index" in b) return <ul className="index">{b.index.map((i) => <li key={i.path}><Link to={i.path}>{i.title}</Link><span>{i.line}</span></li>)}</ul>
  if ("pair" in b) return <Pair {...b.pair} />
  return (
    <div className="scroll" role="region" aria-label={b.label} tabIndex={0}>
      <table>
        <thead><tr>{b.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{b.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}><Words c={c} /></td> : <th key={j} scope="row"><Words c={c} /></th>))}</tr>)}</tbody>
      </table>
    </div>
  )
}

const Words = ({ c }: { c: Cell }) => (typeof c === "string" ? c : <code>{c.code}</code>)

/** Code with the file it is from. Its lines scroll in their own room, and its edge fades where there is more. */
export function Code({ code, file, line }: DrawnCode) {
  const pre = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const copy = () => void navigator.clipboard.writeText(pre.current!.textContent!).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) })
  return (
    <figure className="code">
      {file && <figcaption><span>{file}</span>{line && line > 1 ? <span className="where">line {line}</span> : null}</figcaption>}
      <pre ref={pre} className="scroll" tabIndex={0} aria-label={file ?? "Code"}><code {...raw(code)} /></pre>
      <button type="button" className="copy" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy"}</span></button>
    </figure>
  )
}

const examples = import.meta.glob<{ default: ComponentType }>("../../web/gallery/src/examples/*.tsx")
const live = Object.fromEntries(Object.entries(examples).map(([f, load]) => [f.split("/").at(-1)!.slice(0, -4), lazy(load)]))

/** A component as the desktop draws it, and live. */
function Pair({ name, web, desktop }: { name: string; web: boolean; desktop?: { light: string; dark: string } }) {
  const Live = live[name]
  return (
    <div className="pair" data-one={!web || !desktop || undefined}>
      {desktop && (
        <section aria-label="On the desktop">
          <h2>Desktop <span>a frame of the kit, as HTML</span></h2>
          <div className="stage scroll" tabIndex={0} role="region" aria-label="The desktop's frame" data-frame={name}><div className="only-light" {...raw(desktop.light)} /><div className="only-dark" {...raw(desktop.dark)} /></div>
        </section>
      )}
      {web && (
        <section aria-label="On the web">
          <h2>Web <span>live</span></h2>
          <div className="stage" data-example={name}><Suspense><Live /></Suspense></div>
        </section>
      )}
    </div>
  )
}
