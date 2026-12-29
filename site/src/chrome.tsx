import { useEffect, useRef, type ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { usePreference } from "@ui-sdk/react/preferences"
import { at, door, doors, place, site } from "./pages"
import { Search } from "./search"
import { theme } from "./theme"

export function Bar({ path }: { path: string }) {
  return (
    <header className="bar">
      <Link to="/" className="brand"><span className="brand-mark" aria-hidden /><span>MarrowKit</span></Link>
      <nav aria-label="Site" className="nav">
        {doors.map((s) => <Link key={s.name} className="button ghost" to={s.to} activeOptions={{ exact: true }} aria-current={s.name === door(path) ? "true" : undefined}>{s.name}</Link>)}
      </nav>
      <Menu key={path} path={path} />
      <span className="grow" />
      <Search />
      <Theme />
      <span className="version">{site.version}</span>
    </header>
  )
}

function Theme() {
  const { value } = usePreference(theme)
  const next = theme.values[(theme.values.indexOf(value) + 1) % theme.values.length]
  return (
    <button type="button" className="button ghost" aria-label={`Theme: ${value}. Switch to ${next}`} onClick={() => theme.set(next)}>
      <span className="theme-mark" aria-hidden /><span className="theme-word">{value[0].toUpperCase() + value.slice(1)}</span>
    </button>
  )
}

/** The pages of the section one is in, a group after another. */
function Pages({ path }: { path: string }): ReactNode {
  const here = place(path)?.section
  return here?.groups.map((g, i) => (
    <section key={g.name} aria-label={g.name}>
      {(i > 0 || g.pages[0].step) && <h2>{g.name}</h2>}
      <ul>
        {g.pages.filter((p) => !p.under).map((p) => (
          <li key={p.path}><Link to={p.path} activeOptions={{ exact: true }} aria-current={path === p.path ? "page" : path === p.path + "/all" ? "true" : undefined}>{p.step && <span className="step">{p.step} </span>}{p.title}</Link></li>
        ))}
      </ul>
    </section>
  ))
}

/** The section's pages beside the one shown. It is a list of links and no more, so it needs no script. */
export function Side({ path }: { path: string }) {
  const nav = useRef<HTMLElement>(null)
  // The page shown is in view in its list, which scrolls apart from the page.
  useEffect(() => {
    const [box, a] = [nav.current!, nav.current!.querySelector<HTMLElement>("[aria-current]")]
    if (a && (a.offsetTop < box.scrollTop || a.offsetTop + a.offsetHeight > box.scrollTop + box.clientHeight)) box.scrollTop = a.offsetTop - box.clientHeight / 2
  }, [path])
  return <nav className="side" aria-label="Pages" ref={nav}><Pages path={path} /></nav>
}

/** On a phone the bar's sections and the list at the side are one menu: the sections, and under the present one its pages. */
function Menu({ path }: { path: string }) {
  const box = useRef<HTMLDetailsElement>(null)
  const now = door(path)
  useEffect(() => {
    const out = (e: Event) => { if (box.current?.open && !box.current.contains(e.target as Node)) box.current.open = false }
    document.addEventListener("pointerdown", out)
    return () => document.removeEventListener("pointerdown", out)
  }, [])
  return (
    <details className="menu" ref={box} onKeyDown={(e) => { if (e.key === "Escape" && box.current!.open) { box.current!.open = false; box.current!.querySelector("summary")!.focus() } }}>
      <summary className="button ghost">Menu</summary>
      <nav aria-label="Menu">
        <ul>{doors.map((s) => <li key={s.name}><Link className="menu-section" to={s.to} activeOptions={{ exact: true }} aria-current={s.name === now ? "true" : undefined}>{s.name}</Link>{s.name === now && <div className="side"><Pages path={path} /></div>}</li>)}</ul>
      </nav>
    </details>
  )
}

export function Foot({ path }: { path: string }) {
  return (
    <footer className="foot">
      <span>MarrowKit {site.version}, on Blood {site.blood}.</span>
      <span>Page views are counted without cookies.</span>
      <span className="grow" />
      <a href="https://cloud.marrowkit.com">MarrowKit Cloud</a>
      <a href={at("/llms.txt")}>llms.txt</a>
      {path !== "/404" && <a href={at(path === "/" ? "/index" : path) + ".md"}>This page as Markdown</a>}
    </footer>
  )
}