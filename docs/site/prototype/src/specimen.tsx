import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Tokens } from "./code"
import { Desk, type DeskIn, type Frame, type Node } from "./desk/desk"
import deskUrl from "./desk/desk.wasm?url"
import data from "./gen/data.json"

// One screen's source between the two apps it becomes, both running. The desktop app is the Blood
// program itself, as WebAssembly, its frame written as HTML; the web app is the page marrow wrote,
// in a frame of its own. What is done in one is sent to the other as the same message.

type Link = { role: string; name: string }
type Box = { x: number; y: number; w: number; h: number }
type Found = { desk: Box[]; web: Box[]; line: Box | null; de: number; we: number }
type WebDoor = { core: { list(show: string): { rows: { id: number; title: string; done: boolean }[]; draft: string } }; send(m: unknown): void; go(to: string): void }

const lines = data.source.lines as { n: number; text: string; link: Link | null }[]
const FIRST = lines.findIndex((l) => l.link?.name === "^Add$")
const toWeb = (p: string) => (p === "/" ? "/play/tasks" : p.startsWith("/tasks/") ? "/play/tasks/t/" + p.slice(7) : "/play/tasks" + p)
const toScreen = (p: string) => {
  const r = p.replace(/^\/play\/tasks\/?/, "")
  return r.startsWith("t/") ? { One: { id: Number(r.slice(2)) } } : { List: { show: r === "open" ? "Open" : r === "done" ? "Done" : "All" } }
}
const isDark = () => {
  const t = document.documentElement.dataset.theme
  return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
}
/** A message as Blood writes it. */
function said(m: unknown, type = "Msg"): string {
  if (typeof m === "string") return `${type}.${m}`
  const [name, fields] = Object.entries(m as object)[0]
  const inner = Object.entries(fields as object).map(([k, v]) => `${k}: ${typeof v === "string" ? JSON.stringify(v) : typeof v === "object" ? said(v, k === "to" ? "Screen" : "") : v}`)
  return `${type}${type ? "." : ""}${name} { ${inner.join(", ")} }`
}
const nameOf = (e: Element) => (e.getAttribute("aria-label") ?? e.textContent ?? "").trim()

export function Specimen() {
  const root = useRef<HTMLDivElement>(null)
  const deskEl = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const nodes = useRef<Node[]>(data.poster.dark.nodes as Node[])
  const give = useRef<(input: DeskIn, relay?: boolean) => void>(() => {})
  const hooked = useRef(() => {})
  const [html, setHtml] = useState<string | null>(null)
  const [live, setLive] = useState(false)
  const [active, setActive] = useState(FIRST)
  const [found, setFound] = useState<Found>({ desk: [], web: [], line: null, de: 0, we: 0 })
  const [last, setLast] = useState<string | null>(null)
  const [path, setPath] = useState("/play/tasks")
  const [pane, setPane] = useState<"desk" | "web">("desk")
  const [turn, setTurn] = useState(0)
  const again = useCallback(() => setTurn((t) => t + 1), [])

  const web = () => (frame.current?.contentWindow as unknown as { mk?: WebDoor } | null)?.mk

  // The desktop app: fetched once the page is shown, then given every input.
  useEffect(() => {
    let desk: Desk | null = null
    let deskPath = "/"
    let gone = false
    let shown = ""
    const paint = (f: Frame) => { nodes.current = f.nodes; deskPath = f.path; if (f.html !== shown) { shown = f.html; setHtml(f.html); again() } }
    give.current = (input, relay = true) => {
      if (!desk) return
      const f = desk.give(input)
      paint(f)
      if (!relay) return
      for (const m of f.sent) {
        setLast(said(m))
        if (m === "Back" || (typeof m === "object" && m && "Go" in m)) { web()?.go(toWeb(f.path)); setPath(toWeb(f.path)) } else web()?.send(m)
      }
    }
    const sync = () => {
      const mk = web()
      const at = frame.current?.contentWindow?.location.pathname
      if (!desk || !mk || !at) return
      const vm = mk.core.list("All")
      setPath(at)
      give.current({ Msgs: { list: [{ Loaded: { tasks: vm.rows } }, { Draft: { text: vm.draft } }, ...(toWeb(deskPath) === at ? [] : [{ Go: { to: toScreen(at) } }])] } }, false)
    }
    ;(window as unknown as { mkWeb: unknown }).mkWeb = {
      msg: (m: unknown) => { setLast(said(m)); give.current({ Msgs: { list: [m] } }, false); again() },
      path: (p: string) => { setPath(p); if (toWeb(deskPath) !== p) give.current({ Msgs: { list: [{ Go: { to: toScreen(p) } }] } }, false); again() },
      ready: () => { hooked.current(); sync(); again() },
    }
    const look = () => {
      give.current({ Look: { dark: isDark() } }, false)
      // Said outright: a frame's own colour scheme is not its parent's in every browser.
      const doc = frame.current?.contentDocument?.documentElement
      if (doc) doc.dataset.theme = isDark() ? "dark" : "light"
    }
    const size = () => { const el = deskEl.current; if (el && el.clientWidth) give.current({ Size: { w: el.clientWidth, h: el.clientHeight } }, false) }
    const seen = new MutationObserver(look)
    seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    const scheme = matchMedia("(prefers-color-scheme: dark)")
    scheme.addEventListener("change", look)
    const sized = new ResizeObserver(() => { size(); again() })
    if (deskEl.current) sized.observe(deskEl.current)
    void (async () => {
      const module = await WebAssembly.compileStreaming(fetch(deskUrl))
      if (gone) return
      desk = new Desk(module)
      size()
      desk.give({ Look: { dark: isDark() } })
      paint(desk.give({ Msgs: { list: [{ Loaded: { tasks: data.seed } }] } }))
      sync()
      setLive(true)
    })()
    // The app's clock: its toasts leave by it.
    const clock = setInterval(() => { if (!document.hidden) give.current({ Tick: { ms: Math.round(performance.now()) } }, false) }, 250)
    return () => { gone = true; clearInterval(clock); seen.disconnect(); sized.disconnect(); scheme.removeEventListener("change", look) }
  }, [again])

  // The web page in its frame: what changes in it, and what the pointer is over.
  const lineFor = useCallback((role: string, name: string) => lines.findIndex((l) => l.link && l.link.role === role && new RegExp(l.link.name).test(name)), [])
  useEffect(() => {
    const el = frame.current
    if (!el) return
    let seen: MutationObserver | null = null
    const hook = () => {
      const doc = el.contentDocument
      if (!doc?.body) return
      doc.documentElement.dataset.theme = isDark() ? "dark" : "light"
      if ((doc as unknown as { mkHooked?: boolean }).mkHooked) { again(); return }
      ;(doc as unknown as { mkHooked?: boolean }).mkHooked = true
      seen?.disconnect()
      seen = new MutationObserver(again)
      seen.observe(doc.body, { subtree: true, childList: true, attributes: true, characterData: true })
      doc.addEventListener("scroll", again, { passive: true })
      doc.addEventListener("mouseover", (e) => {
        const t = e.target as Element
        const box = t.closest("[role=checkbox], label")
        const hit = box ? ["checkbox", ""] : t.closest("input") ? ["textbox", ""] : t.closest("h1") ? ["heading", nameOf(t.closest("h1")!)] : t.closest("button, a") ? ["button", nameOf(t.closest("button, a")!)] : / left$/.test(t.textContent ?? "") && !t.children.length ? ["text", t.textContent!] : null
        const at = hit ? lineFor(hit[0], hit[1]) : -1
        if (at >= 0) setActive(at)
      })
      doc.documentElement.dataset.theme = isDark() ? "dark" : "light"
      setPath(el.contentWindow!.location.pathname)
      again()
    }
    hooked.current = hook
    el.addEventListener("load", hook)
    hook()
    return () => { el.removeEventListener("load", hook); seen?.disconnect() }
  }, [again, lineFor])

  // Where the active line's thing is, in both apps.
  useLayoutEffect(() => {
    const at = root.current
    const link = lines[active]?.link
    if (!at || !link) return
    const o = at.getBoundingClientRect()
    const rel = (r: Box, _dx = 0, _dy = 0, grow = 0): Box => ({ x: Math.round(r.x - o.x) - grow, y: Math.round(r.y - o.y) - grow, w: Math.round(r.w) + 2 * grow, h: Math.round(r.h) + 2 * grow })
    const re = new RegExp(link.name)
    const out: Found = { desk: [], web: [], line: null, de: 0, we: 0 }
    // The web page, by role and name.
    const doc = frame.current?.contentDocument
    const fr = frame.current?.getBoundingClientRect()
    const names: string[] = []
    if (fr) out.we = Math.round(fr.x - o.x)
    if (doc?.body && fr && fr.width) {
      const all = (sel: string) => [...doc.querySelectorAll(sel)]
      const hits: Element[] =
        link.role === "heading" ? all("h1")
        : link.role === "textbox" ? all("input:not([type=checkbox])").map((e) => e.closest(".notch") ?? e)
        : link.role === "checkbox" ? all("[role=checkbox]").map((e) => e.closest("label") ?? e)
        : link.role === "button" ? all("button, a").filter((e) => !e.matches("[role=checkbox]") && !e.closest("[data-slot=toast]") && re.test(nameOf(e)))
        : all("span, div, p").filter((e) => !e.children.length && re.test(e.textContent ?? ""))
      for (const e of hits) {
        const r = e.getBoundingClientRect()
        names.push(nameOf(e))
        if (r.bottom > 0 && r.top < fr.height) out.web.push(rel({ x: fr.x + r.x, y: fr.y + r.y, w: r.width, h: r.height }, 0, 0, 2))
      }
    }
    // The desktop app, by role and name where a screen reader has the thing, else by its words.
    const d = deskEl.current
    const dr = d?.getBoundingClientRect()
    if (dr) out.de = Math.round(dr.right - o.x) - 1
    if (d && dr && dr.width) {
      const want = link.role === "textbox" ? "text field" : "button"
      const titles = doc?.body ? [...doc.querySelectorAll("[role=checkbox]")].map((c) => nameOf(c.closest("label") ?? c)) : []
      const ns = nodes.current.filter((n) => n.role === want)
      const picked = link.role === "checkbox" ? ns.filter((n) => titles.includes(n.name)) : link.role === "textbox" ? ns : link.role === "button" ? ns.filter((n) => re.test(n.name) && !titles.includes(n.name)) : []
      for (const n of picked) out.desk.push(rel({ x: dr.x + n.x, y: dr.y + n.y, w: n.w, h: n.h }, 0, 0, link.role === "textbox" ? 0 : 2))
      if (link.role === "textbox") out.desk = out.desk.map((b) => ({ x: b.x - 12, y: b.y - 3, w: b.w + 24, h: b.h + 6 }))
      if (!out.desk.length) {
        for (const e of d.querySelectorAll(".t")) if (!e.children.length && re.test(e.textContent ?? "")) {
const [px, py] = link.role === "button" ? [12, 8] : link.role === "text" ? [8, 4] : [2, 2]
          const r = e.getBoundingClientRect()
          out.desk.push(rel({ x: r.x - px, y: r.y - py, w: r.width + 2 * px, h: r.height + 2 * py }))
        }
      }
    }
    const li = list.current?.children[active] as HTMLElement | undefined
    const lr = list.current?.getBoundingClientRect()
    if (li && lr) {
      const r = li.getBoundingClientRect()
      const mid = Math.min(Math.max(r.y + r.height / 2, lr.y + 6), lr.bottom - 6)
      out.line = rel({ x: lr.x, y: mid, w: lr.width, h: 0 })
    }
    setFound((was) => (JSON.stringify(was) === JSON.stringify(out) ? was : out))
  }, [active, turn, html])

  // The active line stays in sight, the page itself never scrolled for it.
  useEffect(() => {
    const box = list.current
    const li = box?.children[active] as HTMLElement | undefined
    if (!box || !li) return
    const top = li.offsetTop - box.offsetTop
    if (top < box.scrollTop) box.scrollTop = top - 8
    else if (top + li.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + li.offsetHeight - box.clientHeight + 8
  }, [active])

  useEffect(() => {
    addEventListener("resize", again)
    return () => removeEventListener("resize", again)
  }, [again])

  // The pointer and the keys, given to the desktop app as its window would give them.
  const point = (e: React.PointerEvent) => { const r = deskEl.current!.getBoundingClientRect(); return { x: e.clientX - r.x, y: e.clientY - r.y } }
  const over = (e: React.PointerEvent) => {
    const p = point(e)
    give.current({ Move: p })
    let best: Node | null = null
    for (const n of nodes.current) if (p.x >= n.x - 10 && p.x <= n.x + n.w + 10 && p.y >= n.y && p.y <= n.y + n.h && (!best || n.w * n.h < best.w * best.h)) best = n
    if (!best) return
    const boxes = [...(frame.current?.contentDocument?.querySelectorAll("[role=checkbox]") ?? [])].map((c) => nameOf(c.closest("label") ?? c))
    const at = best.role === "text field" ? lineFor("textbox", "") : boxes.includes(best.name) ? lineFor("checkbox", "") : lineFor("button", best.name)
    if (at >= 0) setActive(at)
  }
  const key = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key === "Tab") return
    const named: Record<string, string> = { Enter: "Enter", Backspace: "Backspace", Escape: "Escape", ArrowLeft: "Left", ArrowRight: "Right" }
    if (named[e.key]) give.current({ Key: { name: named[e.key] } })
    else if (e.key.length === 1) give.current({ Text: { text: e.key } })
    else return
    e.preventDefault()
  }
  const step = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0
    if (!dir) return
    e.preventDefault()
    for (let i = active + dir; i >= 0 && i < lines.length; i += dir) if (lines[i].link) { setActive(i); break }
  }

  const y = found.line?.y ?? 0
  // From the line to the app's edge through the gutter, then dotted across the app to the thing.
  const wire = (b: Box, side: "desk" | "web") => {
    const x0 = side === "desk" ? found.line!.x : found.line!.x + found.line!.w
    const edge = side === "desk" ? found.de : found.we
    const mid = Math.round((x0 + edge) / 2)
    const ty = Math.round(b.y + b.h / 2)
    return { gutter: `M${x0} ${y}H${mid}V${ty}H${edge}`, over: `M${edge} ${ty}H${side === "desk" ? b.x + b.w : b.x}`, edge, ty }
  }
  const wires = found.line ? [...found.desk.map((b) => wire(b, "desk")), ...found.web.map((b) => wire(b, "web"))] : []

  return (
    <div className="specimen" ref={root} data-pane={pane} data-live={live || undefined}>
      <div className="switch" role="group" aria-label="Which app to show">
        <Button size="sm" variant="ghost" chosen={pane === "desk"} onClick={() => { setPane("desk"); again() }}>Desktop</Button>
        <Button size="sm" variant="ghost" chosen={pane === "web"} onClick={() => { setPane("web"); again() }}>Web</Button>
      </div>

      <section className="pane desk" aria-label="The desktop app">
        <div className="pane-bar"><span className="dots" aria-hidden><i /><i /><i /></span><span className="pane-title">Tasks</span><span className="pane-kind">desktop</span></div>
        <div className="desk-frame" ref={deskEl} tabIndex={0} role="application" aria-label="The desktop app, running here. Click in it and type as in its window." onPointerMove={over} onPointerDown={(e) => { const p = point(e); give.current({ Move: p }); give.current({ Down: p }) }} onPointerUp={(e) => give.current({ Up: point(e) })} onPointerLeave={() => give.current({ Move: { x: -1, y: -1 } })} onKeyDown={key}>
          {html === null
            ? <><div className="only-dark" dangerouslySetInnerHTML={{ __html: data.poster.dark.html }} /><div className="only-light" dangerouslySetInnerHTML={{ __html: data.poster.light.html }} /></>
            : <div dangerouslySetInnerHTML={{ __html: html }} />}
        </div>
        <p className="pane-note">The desktop program, compiled for this page as it is: the same core, screens, kit and layout. On a Mac the GPU paints each frame; here it is written as HTML.</p>
      </section>

      <section className="pane source" aria-label="The source">
        <div className="pane-bar"><span className="pane-title mono">{data.source.file}</span><span className="pane-kind">{data.source.total} lines</span></div>
        <ol className="src" ref={list} tabIndex={0} role="listbox" aria-label="The list screen's source. Up and Down pick a line; what it draws is marked in both apps." aria-activedescendant={`src-${active}`} onKeyDown={step} onScroll={again}>
          {lines.map((l, i) => {
            const indent = l.text.length - l.text.trimStart().length
            return (
              <li key={l.n} id={`src-${i}`} role="option" aria-selected={i === active} aria-disabled={!l.link} data-linked={l.link ? "" : undefined} onPointerEnter={l.link ? () => setActive(i) : undefined} onClick={l.link ? () => setActive(i) : undefined}>
                <span className="no" aria-hidden>{l.n}</span>
                <code style={{ paddingInlineStart: `${indent / 2 + 2}ch` }}><Tokens text={l.text.trimStart()} /></code>
              </li>
            )
          })}
        </ol>
        <p className="pane-note wire" aria-live="polite">{last ? <><span className="wire-mark" aria-hidden />core.blood took <code>{last}</code></> : <>Press, type or tick in either app: each sends the core one message, shown here.</>}</p>
      </section>

      <section className="pane web" aria-label="The web app">
        <div className="pane-bar"><span className="dots" aria-hidden><i /><i /><i /></span><span className="address mono">{path}</span><span className="pane-kind">web</span></div>
        <iframe ref={frame} className="web-frame" src="/play/tasks" title="The web app: the same screen as a page" />
        <p className="pane-note">The page <code>marrow</code> wrote from the same file: React on real elements. Each filter is a link with an address of its own.</p>
      </section>

      {found.line && (
        <svg className="wires" aria-hidden>
          {wires.map((w, i) => <g key={i}><path d={w.gutter} /><rect x={w.edge - 2} y={w.ty - 2} width={5} height={5} /></g>)}
        </svg>
      )}
      {[...found.desk, ...found.web].map((b, i) => <span key={i} className="mark-box" style={{ left: b.x, top: b.y, width: b.w, height: b.h }} aria-hidden />)}
    </div>
  )
}
