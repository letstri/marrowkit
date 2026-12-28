import { useEffect, useRef } from "react"
import { Link } from "@tanstack/react-router"
import { usePreference } from "@ui-sdk/react/preferences"
import { at, site } from "./pages"
import { Search } from "./search"
import { theme } from "./theme"

/** The parts of the site: a name, where it leads, and the addresses that are of it. */
const DOORS: { name: string; to: string; of: RegExp }[] = [
  { name: "Layers", to: "/layers", of: /^\/layers\b/ },
  { name: "Install", to: "/install", of: /^\/install\b/ },
  { name: "Components", to: "/components", of: /^\/components\b/ },
  { name: "Packages", to: "/packages/prim", of: /^\/packages\b/ },
  { name: "Cloud", to: "/cloud", of: /^\/cloud\b/ },
]

export function Bar({ path }: { path: string }) {
  return (
    <header className="bar">
      <Link to="/" className="brand"><span className="brand-mark" aria-hidden /><span>MarrowKit</span></Link>
      <nav aria-label="Site" className="nav">
        {DOORS.map((d) => <Link key={d.to} className="button ghost" to={d.to} aria-current={d.of.test(path) ? "true" : undefined}>{d.name}</Link>)}
      </nav>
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

/** Every page, a section after another. It is a list of links and no more, so it needs no script; on a phone it folds. */
export function Side({ path }: { path: string }) {
  const nav = useRef<HTMLElement>(null)
  // The page shown is in view in its list, which scrolls apart from the page.
  useEffect(() => {
    const [box, a] = [nav.current!, nav.current!.querySelector<HTMLElement>("[aria-current]")]
    if (a && (a.offsetTop < box.scrollTop || a.offsetTop + a.offsetHeight > box.scrollTop + box.clientHeight)) box.scrollTop = a.offsetTop - box.clientHeight / 2
  }, [path])
  const list = (pages: { path: string; title: string }[]) => <ul>{pages.map((p) => <li key={p.path}><Link to={p.path} activeOptions={{ exact: true }}>{p.title}</Link></li>)}</ul>
  const lists = site.side.map((all) => ({ ...all, pages: all.pages.filter((p) => !p.under) })).map((s) => {
    // Every component is one line until a person is among them, so that what comes after is in sight.
    const each = s.pages.filter((p) => p.path.startsWith("/components/"))
    return (
      <section key={s.section} aria-label={s.section}>
        <h2>{s.section}</h2>
        {list(s.pages.filter((p) => !each.includes(p)))}
        {each.length > 0 && <details key={String(path.startsWith("/components/"))} open={path.startsWith("/components/")}><summary>By name</summary>{list(each)}</details>}
      </section>
    )
  })
  return (
    <>
      <nav className="side" aria-label="Pages" ref={nav}>{lists}</nav>
      <details className="side-fold" key={path}><summary>All pages</summary><nav className="side" aria-label="All pages">{lists}</nav></details>
    </>
  )
}

export function Foot({ path }: { path: string }) {
  return (
    <footer className="foot">
      <span>MarrowKit {site.version}, on Blood {site.blood}.</span>
      <span className="grow" />
      <a href="https://cloud.marrowkit.com">MarrowKit Cloud</a>
      <a href={at("/llms.txt")}>llms.txt</a>
      {path !== "/404" && <a href={at(path === "/" ? "/index" : path) + ".md"}>This page as Markdown</a>}
    </footer>
  )
}