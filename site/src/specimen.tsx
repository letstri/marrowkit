import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import data from "../.gen/specimen.json"
import { Desk, type DeskIn, type Frame, type Node } from "./desk"
import { poster } from "./poster"

// One screen's source between the two apps it becomes, both of them the example itself: the desktop
// program as WebAssembly, its frame written as HTML, and the site marrow wrote, in a frame of its own.
// What is done in one is given to the other as the same message. Neither is fetched before the
// specimen is in view, nor on a connection that asks to save data; until then both are pictures of text.

const PLAY = "/play/tasks"
const KEPT = "marrowkit-tasks"
type Line = { n: number; indent: number; html: string; slot?: string; name?: (string | null)[] }
type Box = { x: number; y: number; w: number; h: number }
type Msg = string | Record<string, Record<string, unknown>>
type Core = { send(m: Msg): void; list(show: "All"): { rows: unknown[]; draft: string }; subscribe(f: () => void): () => void }
type Web = { options: { context: { core: Core } }; history: { replace(to: string): void }; state: { location: { pathname: string } }; subscribe(on: "onResolved", f: () => void): () => void }

const lines = data.lines as Line[]
const FIRST = lines.findIndex((l) => l.slot === "button")
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
/** The names a line's control can have: words as they are written, anything where a value stands. */
const fits = (l: Line, name: string) => new RegExp("^" + l.name!.map((p) => (p === null ? ".*" : escape(p))).join("") + "$").test(name)
const nameOf = (e: Element) => (e.getAttribute("aria-label") ?? e.textContent ?? "").trim()
const isDark = () => {
  const t = document.documentElement.dataset.theme
  return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
}
const toScreen = (path: string) => {
  const one = /^\/tasks\/(\d+)$/.exec(path)
  return one ? { One: { id: Number(one[1]) } } : { List: { show: path === "/open" ? "Open" : path === "/done" ? "Done" : "All" } }
}
/** A message as Blood writes it. */
function said(m: unknown, type = "Msg"): string {
  const of = type && type + "."
  if (typeof m === "string") return of + m
  const [name, fields] = Object.entries(m as object)[0]
  return `${of}${name} { ${Object.entries(fields as object).map(([k, v]) => `${k}: ${typeof v === "string" && k !== "show" ? JSON.stringify(v) : typeof v === "object" ? said(v, k === "to" ? "Screen" : "") : v}`).join(", ")} }`
}

export function Specimen() {
  const root = useRef<HTMLDivElement>(null)
  const deskEl = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const nodes = useRef<Node[]>([])
  const give = useRef<(input: DeskIn, relay?: boolean) => void>(() => {})
  const [html, setHtml] = useState<string>()
  const [run, setRun] = useState(false)
  const [live, setLive] = useState({ desk: false, web: false })
  const [active, setActive] = useState(FIRST)
  const [last, setLast] = useState<string>()
  const [path, setPath] = useState("/")
  const [pane, setPane] = useState<"desk" | "web">("desk")
  const [turn, setTurn] = useState(0)
  const [found, setFound] = useState<{ desk: Box[]; web: Box[]; y: number; edges: [number, number, number, number] }>()
  const again = useCallback(() => setTurn((t) => t + 1), [])
  const doc = () => frame.current?.contentDocument
  /** What a line draws in the web app, by the component's own mark and the name a reader hears. */
  const drawnBy = useCallback((l: Line) => [...(doc()?.querySelectorAll(`[data-slot="${l.slot === "text-field" ? "input" : l.slot}"]`) ?? [])].filter((e) => !e.closest("[data-slot=toast]") && (l.slot === "text-field" || fits(l, nameOf(e.closest("label") ?? e)))), [])
  const lineOf = useCallback((e: Element) => lines.findIndex((l) => l.slot && drawnBy(l).some((d) => d === e || d.contains(e) || (d.closest("label") ?? d).contains(e))), [drawnBy])

  // Both start once the specimen is in view and the page is done.
  useEffect(() => {
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData || matchMedia("(prefers-reduced-data: reduce)").matches) return
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seen.disconnect()
      try { if (localStorage.getItem(KEPT) === null) localStorage.setItem(KEPT, JSON.stringify(data.seed)) } catch { /* the example says itself that nothing is kept */ }
      const start = () => ("requestIdleCallback" in window ? requestIdleCallback(() => setRun(true), { timeout: 1000 }) : setTimeout(() => setRun(true), 200))
      if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true })
    })
    seen.observe(root.current!)
    return () => seen.disconnect()
  }, [])

  useEffect(() => {
    if (!run) return
    let desk: Desk | undefined
    let web: Web | undefined
    let [gone, shown, at] = [false, "", "/"]
    const off: (() => void)[] = []
    const go = (to: string) => { if (web && web.state.location.pathname.replace(PLAY, "").replace(/^$/, "/") !== to) web.history.replace(PLAY + (to === "/" ? "/" : to)) }
    const paint = (f: Frame) => { nodes.current = f.nodes; at = f.path; if (f.html !== shown) { shown = f.html; setHtml(f.html) } }
    give.current = (input, relay = true) => {
      if (!desk) return
      const f = desk.give(input)
      paint(f)
      if (relay) for (const m of f.sent as Msg[]) {
        setLast(said(m))
        if (m === "Back" || (typeof m === "object" && "Go" in m)) go(f.path); else tell?.(m)
      }
    }
    let tell: ((m: Msg) => void) | undefined
    /** The desktop app takes the web app's tasks, draft and address. */
    const join = () => {
      if (!web || !desk) return
      const vm = web.options.context.core.list("All")
      const here = web.state.location.pathname.replace(PLAY, "") || "/"
      give.current({ Msgs: { list: [{ Loaded: { tasks: vm.rows } }, { Draft: { text: vm.draft } }, ...(here === at ? [] : [{ Go: { to: toScreen(here) } }])] } }, false)
    }
    const look = () => {
      give.current({ Look: { dark: isDark() } }, false)
      const d = doc()?.documentElement
      if (d) d.dataset.theme = isDark() ? "dark" : "light"
    }
    const size = () => { const el = deskEl.current!; if (el.clientWidth) give.current({ Size: { w: el.clientWidth, h: el.clientHeight } }, false); again() }

    const el = frame.current!
    const hook = () => {
      const w = el.contentWindow as (Window & { __TSR_ROUTER__?: Web }) | null
      const r = w?.__TSR_ROUTER__
      // Its first page is there to read before the example has read its tasks.
      if (w?.document.readyState !== "complete" || !w.document.querySelector("[data-slot=checkbox], [data-slot=empty-state]") || !r) { if (!gone) setTimeout(hook, 50); return }
      web = r
      const core = r.options.context.core
      const send = core.send.bind(core)
      tell = send
      // The desktop first: as the core takes a message it also reads back what it kept, which must come
      // after it and is not the reader's doing.
      core.send = (m: Msg) => { give.current({ Msgs: { list: [m] } }, false); if (typeof m === "string" || !("Loaded" in m)) setLast(said(m)); send(m) }
      off.push(core.subscribe(again), r.subscribe("onResolved", () => { setPath(r.state.location.pathname.replace(PLAY, "") || "/"); join(); again() }))
      const seen = new MutationObserver(again)
      seen.observe(w.document.body, { subtree: true, childList: true, attributes: true, characterData: true })
      w.document.addEventListener("scroll", again, { passive: true })
      w.document.addEventListener("mouseover", (e) => { const n = lineOf(e.target as Element); if (n >= 0) setActive(n) })
      off.push(() => seen.disconnect())
      look()
      join()
      setLive((l) => ({ ...l, web: true }))
    }
    hook()

    void WebAssembly.compileStreaming(fetch("/desk.wasm")).then((module) => {
      if (gone) return
      desk = new Desk(module)
      size()
      desk.give({ Look: { dark: isDark() } })
      paint(desk.give({ Msgs: { list: [{ Loaded: { tasks: data.seed } }] } }))
      join()
      setLive((l) => ({ ...l, desk: true }))
    }, () => { /* the frame drawn at the build stays */ })

    const themed = new MutationObserver(look)
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    const scheme = matchMedia("(prefers-color-scheme: dark)")
    scheme.addEventListener("change", look)
    const sized = new ResizeObserver(size)
    sized.observe(deskEl.current!)
    // The app's clock: its toasts leave by it.
    const clock = setInterval(() => { if (!document.hidden) give.current({ Tick: { ms: Math.round(performance.now()) } }, false) }, 250)
    return () => { gone = true; clearInterval(clock); themed.disconnect(); sized.disconnect(); scheme.removeEventListener("change", look); off.forEach((f) => f()) }
  }, [run, again, lineOf])

  /** The desktop's own boxes of what the web names: a node a reader has, else the words in the frame. */
  const onDesk = (l: Line, names: string[]) => {
    const d = deskEl.current!
    if (l.slot === "text-field") return nodes.current.filter((n) => n.role === "text field").map((n) => ({ x: n.x - 12, y: n.y - 3, w: n.w + 24, h: n.h + 6 }))
    const hits = nodes.current.filter((n) => names.includes(n.name))
    if (hits.length) return hits.map((n) => ({ x: n.x - 2, y: n.y - 2, w: n.w + 4, h: n.h + 4 }))
    const o = d.getBoundingClientRect()
    return [...d.querySelectorAll(".t")].filter((e) => !e.children.length && names.includes(e.textContent!.trim())).map((e) => { const r = e.getBoundingClientRect(); return { x: r.x - o.x - 6, y: r.y - o.y - 4, w: r.width + 12, h: r.height + 8 } })
  }

  // Where the picked line's things are, in both apps.
  useLayoutEffect(() => {
    const l = lines[active]
    if (!l?.slot || !live.web || !live.desk) return
    const o = root.current!.getBoundingClientRect()
    const [d, f, s] = [deskEl.current!, frame.current!, list.current!].map((e) => e.getBoundingClientRect())
    const hits = drawnBy(l)
    const place = (b: Box, r: DOMRect) => ({ x: Math.round(r.x - o.x + b.x), y: Math.round(r.y - o.y + b.y), w: Math.round(b.w), h: Math.round(b.h) })
    const inside = (b: Box, r: DOMRect) => r.width > 0 && b.y + b.h > 0 && b.y < r.height
    const web = hits.map((e) => { const r = (e.closest("label") ?? e.closest(".notch") ?? e).getBoundingClientRect(); return { x: r.x - 2, y: r.y - 2, w: r.width + 4, h: r.height + 4 } }).filter((b) => inside(b, f)).map((b) => place(b, f))
    const desk = onDesk(l, hits.map((e) => nameOf(e.closest("label") ?? e))).filter((b) => inside(b, d)).map((b) => place(b, d))
    const li = s.height ? list.current!.children[active].getBoundingClientRect() : s
    const next = { desk, web, y: Math.round(Math.min(Math.max(li.y + li.height / 2, s.y + 6), s.bottom - 6) - o.y), edges: [d.right - o.x - 1, s.x - o.x, s.right - o.x, f.x - o.x].map(Math.round) as [number, number, number, number] }
    setFound((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next))
  }, [active, turn, html, live, pane, drawnBy])

  // The picked line stays in sight; the page itself is never scrolled for it.
  useEffect(() => {
    const [box, li] = [list.current!, list.current!.children[active] as HTMLElement]
    const top = li.offsetTop - box.offsetTop
    if (top < box.scrollTop) box.scrollTop = top - 8
    else if (top + li.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + li.offsetHeight - box.clientHeight + 8
  }, [active])

  // The pointer and the keys, given to the desktop app as its window would give them.
  const point = (e: React.PointerEvent) => { const r = deskEl.current!.getBoundingClientRect(); return { x: e.clientX - r.x, y: e.clientY - r.y } }
  const over = (e: React.PointerEvent) => {
    const p = point(e)
    give.current({ Move: p })
    const n = lines.findIndex((l) => l.slot && onDesk(l, drawnBy(l).map((d) => nameOf(d.closest("label") ?? d))).some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h))
    if (n >= 0) setActive(n)
  }
  // A press redraws the frame, and WebKit gives the keyboard to nothing when what was pressed is gone, so
  // the frame takes it as the press ends.
  const key = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !live.desk) return
    // Tab moves inside the app while there is a stop left, as in its window; Escape leaves for the page.
    const named: Record<string, string> = { Enter: "Enter", Backspace: "Backspace", ArrowLeft: "Left", ArrowRight: "Right", Home: "Home", End: "End", " ": "Space" }
    if (e.key === " " && nodes.current.some((n) => n.role === "text field" && n.on)) give.current({ Text: { text: " " } })
    else if (named[e.key]) give.current({ Key: { name: named[e.key] } })
    else if (e.key.length === 1) give.current({ Text: { text: e.key } })
    else return
    e.preventDefault()
  }
  const step = (e: React.KeyboardEvent) => {
    const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0
    if (!by) return
    e.preventDefault()
    for (let i = active + by; lines[i]; i += by) if (lines[i].slot) return setActive(i)
  }

  const wires = found ? [...found.desk.map((b) => wire(found.edges[1], found.edges[0], found.y, b)), ...found.web.map((b) => wire(found.edges[2], found.edges[3], found.y, b))] : []
  const raw = (h: string) => ({ dangerouslySetInnerHTML: { __html: h } })
  return (
    <div className="specimen" ref={root} data-pane={pane} data-live={(live.desk && live.web) || undefined}>
      <div className="which" role="group" aria-label="Which app to show">
        <Button size="sm" variant="ghost" chosen={pane === "desk"} onClick={() => setPane("desk")}>Desktop</Button>
        <Button size="sm" variant="ghost" chosen={pane === "web"} onClick={() => setPane("web")}>Web</Button>
      </div>

      <section className="pane desk" aria-label="The desktop app">
        <div className="pane-bar"><span className="dots" aria-hidden><i /><i /><i /></span><span className="pane-title">Tasks</span><span className="pane-kind">desktop</span></div>
        <div className="desk-frame" ref={deskEl} tabIndex={0} role="application" aria-label="The desktop app, running here. Click in it and type, as in its window."
          onPointerMove={over} onPointerDown={(e) => { const p = point(e); give.current({ Move: p }); give.current({ Down: p }) }} onPointerUp={(e) => { e.currentTarget.focus({ preventScroll: true }); give.current({ Up: point(e) }) }} onPointerLeave={() => give.current({ Move: { x: -1, y: -1 } })} onKeyDown={key}>
          {html === undefined ? <><div className="only-dark" {...raw(data.poster.dark)} /><div className="only-light" {...raw(data.poster.light)} /></> : <div {...raw(html)} />}
        </div>
        <p className="pane-note">The desktop program, compiled for this page as it is: the same core, screens, kit and layout. On a Mac the GPU paints each frame; here it is written as HTML.</p>
      </section>

      <section className="pane source" aria-label="The source">
        <div className="pane-bar"><span className="pane-title mono">{data.file}</span><span className="pane-kind">{lines.length} lines</span></div>
        <ol className="src" ref={list} tabIndex={0} role="listbox" aria-label="The list screen's source. Up and Down pick a line; what it draws is marked in both apps." aria-activedescendant={`src-${active}`} onKeyDown={step} onScroll={again}>
          {lines.map((l, i) => (
            <li key={l.n} id={`src-${i}`} role="option" aria-selected={i === active} aria-disabled={!l.slot} data-linked={l.slot && ""} onPointerEnter={l.slot ? () => setActive(i) : undefined} onClick={l.slot ? () => setActive(i) : undefined}>
              <span className="no" aria-hidden>{l.n}</span><code style={{ paddingInlineStart: `${l.indent / 2 + 2}ch` }} {...raw(l.html)} />
            </li>
          ))}
        </ol>
        <p className="pane-note wire" aria-live="polite">{last ? <><span className="wire-mark" aria-hidden />core.blood took <code>{last}</code></> : <>Press, type or tick in either app: each sends the core one message, shown here.</>}</p>
      </section>

      <section className="pane web" aria-label="The web app">
        <div className="pane-bar"><span className="dots" aria-hidden><i /><i /><i /></span><span className="address mono">{path}</span><span className="pane-kind">web</span></div>
        <div className="web-frame">
          {!live.web && <div className="web-poster" inert suppressHydrationWarning {...raw(poster())} />}
          {run && <iframe ref={frame} src={PLAY} data-live={live.web || undefined} title="The web app: the same screen as a page" />}
        </div>
        <p className="pane-note">The page <code>marrow</code> wrote from the same file: React on real elements. Each filter is a link with an address of its own.</p>
      </section>

      {found && <svg className="wires" aria-hidden>{wires.map((w, i) => <g key={i}><path d={w.d} /><rect x={w.x - 2} y={w.y - 2} width={5} height={5} /></g>)}</svg>}
      {found && [...found.desk, ...found.web].map((b, i) => <span key={i} className="mark-box" style={{ left: b.x, top: b.y, width: b.w, height: b.h }} aria-hidden />)}
    </div>
  )
}

/** From the line's edge to the app's, through the gutter between them, to the height of the thing. */
function wire(from: number, to: number, y: number, b: Box) {
  const at = Math.round(b.y + b.h / 2)
  return { d: `M${from} ${y}H${Math.round((from + to) / 2)}V${at}H${to}`, x: to, y: at }
}
