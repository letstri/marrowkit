import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import data from "../.gen/specimen.json"
import type { Node } from "../gen/desk.ts"
import { at } from "./pages"

// The tasks app of the examples beside the source that draws it. Every state a press can bring it to
// was drawn by the program itself as the site was made, so a press goes from one frame to the next as
// the program did. The first frame is in the page; the others are one file, asked for as the pointer or
// the keyboard first comes to the app.

type State = { page: number; nodes: Node[] }
type States = { pages: string[]; states: Record<string, State> }
type Line = { n: number; text: string; rows: { indent: number; html: string }[] }
const [light, dark] = data.first as { key: string; html: string; nodes: Node[] }[]
const sources = data.sources as { list: Line[]; one: Line[] }

let come: Promise<States> | undefined
const load = () => (come ??= fetch(at("/states.json")).then((r) => r.json() as Promise<States>).catch((e: Error) => { come = undefined; throw e }))
const isDark = () => {
  const t = document.documentElement.dataset.theme
  return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
}

export function Specimen() {
  const root = useRef<HTMLDivElement>(null)
  const app = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const [all, setAll] = useState<States>()
  // Where the app is: none until the page runs, when the first frame is shown in the page's theme.
  const [key, setKey] = useState<string>()
  const [said, setSaid] = useState<string>()
  const [failed, setFailed] = useState(false)
  const [line, setLine] = useState<number>()
  const [wires, setWires] = useState<string[]>([])

  const start = key === dark.key ? dark : light
  const state = key === undefined ? undefined : all?.states[key]
  const nodes = useMemo(() => (key === undefined ? [] : (state ?? start).nodes), [key, state, start])
  const lines = key?.split(" ")[1].startsWith("/tasks/") ? sources.one : sources.list
  const linked = lines.filter((l) => nodes.some((n) => n.line === l.n))
  const active = linked.find((l) => l.n === line) ?? linked.find((l) => l.text.startsWith("checkbox")) ?? linked[0]
  const marked = nodes.filter((n) => active && n.line === active.n)

  // The app follows the page's theme, as a window follows the system's.
  useEffect(() => {
    const look = () => setKey((k) => (isDark() ? "1" : "0") + (k ?? light.key).slice(1))
    look()
    const seen = new MutationObserver(look)
    seen.observe(document.documentElement, { attributeFilter: ["data-theme"] })
    const system = matchMedia("(prefers-color-scheme: dark)")
    system.addEventListener("change", look)
    return () => { seen.disconnect(); system.removeEventListener("change", look) }
  }, [])

  const fetchAll = () => load().then((s) => { setAll(s); setFailed(false) }, () => setFailed(true))
  const press = (n: Node) => void fetchAll().then(() => { if (come) { setKey(n.to); setSaid(n.says) } })
  // What had the keyboard may not be in the next state: the app keeps it then.
  const had = useRef(false)
  useLayoutEffect(() => { if (had.current && document.activeElement === document.body) app.current!.focus() }, [key])

  // The marked line is in view in the source, unless the pointer is there and chose it.
  useLayoutEffect(() => {
    const ol = list.current!, row = ol.querySelector<HTMLElement>('[aria-selected="true"]')
    if (key === undefined || !row || ol.matches(":hover")) return
    if (row.offsetTop < ol.scrollTop) ol.scrollTop = row.offsetTop - 8
    else if (row.offsetTop + row.offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTop = row.offsetTop + row.offsetHeight - ol.clientHeight + 8
  }, [active?.n, key])

  // A wire goes from each box to the line that draws it.
  useLayoutEffect(() => {
    const draw = () => {
      const from = root.current!.getBoundingClientRect(), row = list.current!.querySelector('[aria-selected="true"]')?.getBoundingClientRect(), box = list.current!.getBoundingClientRect()
      if (!row) return setWires([])
      const y = Math.min(Math.max(row.top + row.height / 2, box.top), box.bottom) - from.top
      const middle = (app.current!.getBoundingClientRect().right + box.left) / 2 - from.left
      setWires([...app.current!.querySelectorAll(".mark-box")].map((m) => { const r = m.getBoundingClientRect(); return `M${Math.round(app.current!.getBoundingClientRect().right - from.left)} ${Math.round(r.top + r.height / 2 - from.top)}H${Math.round(middle)}V${Math.round(y)}H${Math.round(box.left - from.left)}` }))
    }
    draw()
    const sized = new ResizeObserver(draw)
    sized.observe(root.current!)
    const ol = list.current!
    ol.addEventListener("scroll", draw)
    return () => { sized.disconnect(); ol.removeEventListener("scroll", draw) }
  }, [active?.n, nodes])

  const step = (by: number) => {
    const next = linked[Math.min(Math.max(linked.findIndex((l) => l.n === active?.n) + by, 0), linked.length - 1)]
    if (next) setLine(next.n)
  }

  return (
    <div className="specimen" ref={root}>
      <section className="pane" aria-label="The app">
        <div className="pane-bar"><span className="dots" aria-hidden><i /><i /><i /></span><span className="pane-title">Tasks</span></div>
        <div className="app" ref={app} tabIndex={-1} onPointerEnter={fetchAll} onFocus={() => { had.current = true; void fetchAll() }} onBlur={(e) => { if (e.relatedTarget) had.current = false }}>
          <div className="window">
            {key === undefined
              ? <><div className="only-light" dangerouslySetInnerHTML={{ __html: light.html }} /><div className="only-dark" dangerouslySetInnerHTML={{ __html: dark.html }} /></>
              : <div dangerouslySetInnerHTML={{ __html: state ? all!.pages[state.page] : start.html }} />}
            {nodes.filter((n) => n.to).map((n) => (
              <button key={`${n.role} ${n.name}`} type="button" aria-label={n.name} style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
                {...(n.role === "switch" ? { role: "switch", "aria-checked": Boolean(n.on) } : n.role === "radio button" ? { "aria-pressed": Boolean(n.on) } : {})}
                onClick={() => press(n)} onPointerEnter={() => n.line && setLine(n.line)} onFocus={() => n.line && setLine(n.line)} />
            ))}
            {marked.map((n) => <span key={`${n.role} ${n.name}`} className="mark-box" style={{ left: n.x, top: n.y, width: n.w, height: n.h }} />)}
          </div>
        </div>
        <p className="pane-note" aria-live="polite">{failed ? "The other states did not come. Press once more." : said ? <>The press sent <code>{said}</code>.</> : "The components drew these frames as this page was made, one for each state a press leads to. Typing is left out."}</p>
      </section>
      <section className="pane source" aria-label="The source">
        <div className="pane-bar"><span className="pane-title mono">{data.file}</span></div>
        <ol className="src" ref={list} role="listbox" aria-label="Lines that draw something" tabIndex={0} aria-activedescendant={key === undefined || !active ? undefined : `line-${active.n}`}
          onKeyDown={(e) => { const by = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); step(by) } }}>
          {lines.map((l) => {
            const live = linked.includes(l)
            return (
              <li key={l.n} id={`line-${l.n}`} role="option" aria-disabled={!live} data-linked={live || undefined} aria-selected={live && l === active} onPointerEnter={() => live && setLine(l.n)}>
                <span className="no" aria-hidden>{l.n}</span><code>{l.rows.map((r, i) => <span key={i} style={{ paddingInlineStart: `${r.indent / 2 + 2}ch` }} dangerouslySetInnerHTML={{ __html: r.html }} />)}</code>
              </li>
            )
          })}
        </ol>
        <p className="pane-note"><span className="wire-mark" aria-hidden />A marked line draws what is boxed in the app. Point at either, or move with the arrow keys.</p>
      </section>
      <svg className="wires" aria-hidden>{wires.map((d, i) => <path key={i} d={d} />)}</svg>
    </div>
  )
}