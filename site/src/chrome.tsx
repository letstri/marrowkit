import { useEffect, useRef } from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import { usePreference } from "@ui-sdk/react/preferences"
import { Button } from "@/components/ui/button"
import { site } from "./pages"
import { Search } from "./search"
import { theme } from "./theme"

const DOORS: [string, string][] = [["Docs", "/start/desktop"], ["Components", "/components"], ["Compiler", "/compiler"]]

export function Bar({ path }: { path: string }) {
  const at = path.startsWith("/components") ? "Components" : path.startsWith("/compiler") ? "Compiler" : site.side.some((s) => s.pages.some((p) => p.path === path)) ? "Docs" : ""
  return (
    <header className="bar">
      <Link to="/" className="brand"><span className="brand-mark" aria-hidden /><span>MarrowKit</span></Link>
      <nav aria-label="Site" className="nav">
        {DOORS.map(([name, to]) => <Button key={to} variant="ghost" size="sm" chosen={at === name} render={<Link to={to} />}>{name}</Button>)}
      </nav>
      <span className="grow" />
      <Search />
      <Theme />
      <a className="version" href="/changelog">{site.version}</a>
    </header>
  )
}

function Theme() {
  const { value } = usePreference(theme)
  const next = theme.values[(theme.values.indexOf(value) + 1) % theme.values.length]
  return (
    <Button variant="ghost" size="sm" aria-label={`Theme: ${value}. Switch to ${next}`} onClick={() => theme.set(next)}>
      <span className="theme-mark" aria-hidden /><span className="theme-word">{value[0].toUpperCase() + value.slice(1)}</span>
    </Button>
  )
}

/** Every page, a section after another. It is a list of links and no more, so it needs no script; on a phone it folds. */
export function Side({ path }: { path: string }) {
  const nav = useRef<HTMLElement>(null)
  // The page shown is in view in its list, which scrolls apart from the page.
  useEffect(() => {
    const [box, a] = [nav.current!, nav.current!.querySelector<HTMLElement>("[aria-current]")]
    if (a && (a.offsetTop < box.scrollTop || a.offsetTop + a.offsetHeight > box.scrollTop + box.clientHeight)) box.scrollTop = a.offsetTop - box.clientHeight / 2
  }, [path])
  const lists = site.side.map((s) => (
    <section key={s.section} aria-label={s.section}>
      <h2>{s.section}</h2>
      <ul>{s.pages.map((p) => <li key={p.path}><Link to={p.path} activeOptions={{ exact: true }}>{p.title}</Link></li>)}</ul>
    </section>
  ))
  return (
    <>
      <nav className="side" aria-label="Pages" ref={nav}>{lists}</nav>
      <details className="side-fold" key={path}><summary>All pages</summary><nav className="side" aria-label="All pages">{lists}</nav></details>
    </>
  )
}

export function Foot({ path }: { path: string }) {
  const missing = useRouterState({ select: (s) => s.matches.some((m) => m.status === "notFound") }) || path === "/404"
  return (
    <footer className="foot">
      <span>MarrowKit {site.version}, on Blood {site.blood}. MIT.</span>
      <span className="grow" />
      <a href="/llms.txt">llms.txt</a>
      {!missing && <a href={(path === "/" ? "/index" : path) + ".md"}>This page as Markdown</a>}
      <a href="/changelog">Changelog</a>
    </footer>
  )
}
