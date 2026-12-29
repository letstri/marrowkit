import { Link, useLocation, useNavigate } from "@tanstack/react-router"
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react"
import type { Drawn, DrawnCode } from "../gen/draw.ts"
import type { Layer } from "../gen/layers.ts"
import type { Cell } from "../gen/page.ts"
import { at } from "./pages"

/** The blocks of a page, in order. */
export function Blocks({ blocks }: { blocks: Drawn[] }) {
  const go = useNavigate()
  // An item one was sent to is open.
  const hash = useLocation({ select: (l) => l.hash })
  useEffect(() => { const at = hash ? document.getElementById(hash)?.closest("details") : undefined; if (at && !at.open) { at.open = true; at.scrollIntoView() } }, [hash])
  // A link in the written text goes as the Router's own do.
  const follow = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.("a")
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.origin !== location.origin || /\.\w+$/.test(a.pathname) || (a.pathname === location.pathname && a.hash)) return
    e.preventDefault()
    void go({ to: a.pathname.slice(at("").length), hash: a.hash.slice(1) })
  }
  return <div className="blocks" onClick={follow}>{blocks.map((b, i) => <One key={i} b={b} />)}</div>
}

const raw = (html: string) => ({ dangerouslySetInnerHTML: { __html: html } })

function One({ b }: { b: Drawn }) {
  if ("h" in b) { const H = b.h === 2 ? "h2" : "h3"; return <H id={b.id}><a className="anchor" href={"#" + b.id}>{b.text}</a></H> }
  if ("html" in b) return <div className="prose" {...raw(b.html)} />
  if ("code" in b) return b.fold ? <details className="fold"><summary><span>{b.fold}</span></summary><Code {...b} /></details> : <Code {...b} />
  if ("columns" in b) return <div className="two">{b.columns.map((c, i) => <div key={i}>{c.map((x, j) => <One key={j} b={x} />)}</div>)}</div>
  if ("items" in b) return <Items {...b} />
  if ("index" in b) return <ul className="index">{b.index.map((i) => <li key={i.path}><Link to={i.path}>{i.title}</Link><span>{i.line}</span></li>)}</ul>
  if ("aside" in b) return <aside className="hint"><p>{b.aside}</p><Link to={b.to}>{b.words}</Link></aside>
  if ("door" in b) return <p className="door"><a className="button" href={b.to}>{b.door}</a><span>{b.line}</span></p>
  if ("way" in b) return <Way {...b} />
  if ("share" in b) return <Share {...b} />
  if ("cards" in b) return <Cards {...b} />
  if ("layers" in b) return <Layers layers={b.layers} small={b.small} />
  if ("frame" in b) return <div className="stage scroll" data-frame={b.frame} role="group" aria-label={`${b.frame.replace("on-", "")}, as the kit draws it`} tabIndex={b.label ? 0 : undefined}><div className="only-light" {...raw(b.light)} /><div className="only-dark" {...raw(b.dark)} /></div>
  return (
    <div className="scroll" role="region" aria-label={b.label} tabIndex={0}>
      <table>
        <thead><tr>{b.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{b.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}><Words c={c} /></td> : <th key={j} scope="row"><Words c={c} /></th>))}</tr>)}</tbody>
      </table>
    </div>
  )
}

/** Each public item, shut. Constants of one kind are one row, and an address leads to any of them. */
const Items = ({ items, also }: Extract<Drawn, { items: unknown }>) => (
  <>
    {items.length > 0 && <div className="items">{items.map(({ names: [one, ...more], ...i }) => (
      <details key={one.id} id={one.id}>
        <summary><span><code>{one.name}</code>{more.length > 0 && <small> and {more.length} more</small>} <span>{i.line}</span></span></summary>
        {more.map((n) => <span key={n.id} id={n.id} />)}
        <Code code={i.code} lang="blood" file={i.file} />{i.doc && <div className="prose" {...raw(i.doc)} />}
      </details>
    ))}</div>}
    {also.length > 0 && <p className="also">Also public: {also.map((n, k) => <span key={n.id}>{k > 0 && ", "}<code id={n.id}>{n.name}</code></span>)}.</p>}
  </>
)

const Words = ({ c }: { c: Cell }) => (typeof c === "string" ? c : <code>{c.code}</code>)

/** How an app gets to people: a box after another. */
const Way = ({ way }: Extract<Drawn, { way: unknown }>) => <ol className="way" aria-label="From your code to people">{way.map((s) => <li key={s.name}><strong>{s.name}</strong><span>{s.line}</span></li>)}</ol>

/** A release that goes to more people step by step, drawn: nobody's. */
function Share({ share, back }: Extract<Drawn, { share: unknown }>) {
  return (
    <figure className="share">
      <figcaption>An example</figcaption>
      <ol>{share.map((s) => <li key={s.name}><i aria-hidden style={{ "--at": s.at / 100 } as CSSProperties} /><strong>{s.name}</strong> <span>{s.line}</span></li>)}</ol>
      <p>{back}</p>
    </figure>
  )
}

const Cards = ({ cards }: Extract<Drawn, { cards: unknown }>) => <ol className="cards">{cards.map((c) => <li key={c.name}><strong>{c.name}</strong><p>{c.line}</p>{c.code && (/^[a-z]/.test(c.code) ? <code>{c.code}</code> : <span className="press">{c.code}</span>)}</li>)}</ol>

/** What MarrowKit is made of, as it stands: what is over another stands on it. Read out, it is a list from the top down. */
function Layers({ layers, small }: { layers: Layer[]; small: boolean }) {
  return (
    <ol className="layers" data-small={small || undefined} aria-label="The layers, from the top down">
      {layers.map((l) => (
        <li key={l.id} id={l.id} data-layer={l.id}>
          <p className="layer-name">{l.name}</p>
          <p>{l.line}</p>
          <ul>{l.parts.map((p) => <li key={p.name}>{p.to.startsWith("/") ? <Link to={p.to}>{p.name}</Link> : <a href={p.to}>{p.name}</a>}{!small && <span> {p.line}</span>}</li>)}</ul>
          {!small && l.on.length > 0 && <p className="layer-on">Stands on {l.on.join(", ")}</p>}
          {!small && l.only && <p className="layer-only">Take only this if {l.only}.</p>}
        </li>
      ))}
    </ol>
  )
}

/** Code with the file it is from. Its lines scroll in their own room, and its edge fades where there is more. */
export function Code({ code, lang, file }: DrawnCode) {
  const pre = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const copy = () => void navigator.clipboard.writeText(pre.current!.textContent!.trimEnd()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) })
  return (
    <figure className="code">
      {file && <figcaption>{file}</figcaption>}
      <pre ref={pre} className="scroll" tabIndex={0} aria-label={file ?? "Code"}><code data-lang={lang} {...raw(code)} /></pre>
      <button type="button" className="copy" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy"}</span></button>
    </figure>
  )
}
