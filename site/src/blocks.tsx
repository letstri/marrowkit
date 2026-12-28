import { Link, useLocation, useNavigate } from "@tanstack/react-router"
import { useEffect, useRef, useState, type MouseEvent } from "react"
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
  if ("code" in b) return b.fold ? <details className="fold"><summary>{b.fold}</summary><Code {...b} /></details> : <Code {...b} />
  if ("columns" in b) return <div className="two">{b.columns.map((c, i) => <div key={i}>{c.map((x, j) => <One key={j} b={x} />)}</div>)}</div>
  if ("items" in b) return <div className="items">{b.items.map((i) => <details key={i.id} id={i.id}><summary><code>{i.name}</code> <span>{i.line}</span></summary><Code code={i.code} file={i.file} />{i.doc && <div className="prose" {...raw(i.doc)} />}</details>)}</div>
  if ("index" in b) return <ul className="index">{b.index.map((i) => <li key={i.path}><Link to={i.path}>{i.title}{i.code && <code> {i.code}</code>}</Link><span>{i.line}</span></li>)}</ul>
  if ("aside" in b) return <aside className="hint"><p>{b.aside}</p><Link to={b.to}>{b.words}</Link></aside>
  if ("build" in b) return <Build {...b} />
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

const Words = ({ c }: { c: Cell }) => (typeof c === "string" ? c : <code>{c.code}</code>)

/** A build as MarrowKit Cloud shows it, drawn. */
function Build({ build, took, job, steps }: Extract<Drawn, { build: unknown }>) {
  const now = steps.findIndex(([, t]) => !t)
  return (
    <figure className="build">
      <div>
        <p className="build-head"><strong>{build}</strong><span>Building</span><small>{took}</small></p>
        <p>{job}</p>
        <ol>{steps.map(([name, t], i) => <li key={name} data-at={t ? "done" : i === now ? "now" : "next"}>{name}<small>{t ?? (i === now ? "Now" : "Waits")}</small></li>)}</ol>
      </div>
      <figcaption>A build, step by step.</figcaption>
    </figure>
  )
}

/** What MarrowKit is made of, as it stands: what is over another stands on it. Read out, it is a list from the top down. */
function Layers({ layers, small }: { layers: Layer[]; small: boolean }) {
  return (
    <ol className="layers" data-small={small || undefined} aria-label="The layers, from the top down">
      {layers.map((l) => (
        <li key={l.id} id={l.id} data-layer={l.id}>
          <p className="layer-name">{l.name}</p>
          <p>{l.line}</p>
          <ul>{l.parts.map((p) => <li key={p.name}>{p.to.startsWith("/") ? <Link to={p.to}>{p.name}</Link> : <a href={p.to}>{p.name}</a>}{p.code && <code> {p.code}</code>}{!small && <span> {p.line}</span>}</li>)}</ul>
          {!small && l.on.length > 0 && <p className="layer-on">Stands on {l.on.join(", ")}</p>}
          {!small && l.only && <p className="layer-only">Take only this if {l.only}.</p>}
        </li>
      ))}
    </ol>
  )
}

/** Code with the file it is from. Its lines scroll in their own room, and its edge fades where there is more. */
export function Code({ code, file }: DrawnCode) {
  const pre = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const copy = () => void navigator.clipboard.writeText(pre.current!.textContent!).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) })
  return (
    <figure className="code">
      {file && <figcaption>{file}</figcaption>}
      <pre ref={pre} className="scroll" tabIndex={0} aria-label={file ?? "Code"}><code {...raw(code)} /></pre>
      <button type="button" className="copy" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy"}</span></button>
    </figure>
  )
}
