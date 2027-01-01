import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { Suspense, use, useEffect, useRef, useState } from "react"
import { Blocks } from "../blocks"
import { Side } from "../chrome"
import dark from "../final-dark.avif"
import light from "../final-light.avif"
import { arrive, at, head, page, place, site } from "../pages"

const clean = (splat = "") => "/" + splat.replace(/\/$/, "")
const every = site.side.flatMap((s) => s.groups.flatMap((g) => g.pages))
const read = every.filter((p) => !p.under)

/** Every page but the home page: what a person wrote and what is generated are drawn alike. */
export const Route = createFileRoute("/$")({
  loader: async ({ params, preload }) => { if (!(await arrive(clean(params._splat), preload))) throw notFound() },
  head: ({ params }) => { const p = every.find((p) => p.path === clean(params._splat)); return p ? head(p.path, `${p.title} · MarrowKit`, p.line) : { meta: [{ title: "Not found · MarrowKit" }] } },
  component: () => { const path = clean(Route.useParams()._splat); return <div className="docs"><Side path={path} /><Suspense><Doc key={path} path={path} /></Suspense></div> },
})

function Doc({ path }: { path: string }) {
  const p = use(page(path)!)
  const heads = p.blocks.flatMap((b) => ("h" in b && b.h === 2 ? [b] : []))
  const { section, group } = place(path)!
  // One after another within a section, and then into the next; a page under another leads back to it.
  const here = read.findIndex((e) => e.path === path)
  const [before, after] = here < 0 ? [read.findLast((e) => path.startsWith(e.path + "/"))] : [read[here - 1], read[here + 1]]
  const way = (word: string, to: (typeof read)[number]) => { const s = place(to.path)!.section; return <Link to={to.path} rel={word === "Next" ? "next" : "prev"}><small>{word}{s !== section && `, in ${s.name}`}</small> <span>{to.title}</span></Link> }
  return (
    <>
      <main className="text doc" id="content">
        <p className="crumb">{section.name}{section.groups.length > 1 && group.name !== section.name && <> <span aria-hidden>/</span> {group.name}</>}</p>
        <h1>{p.title}</h1>
        <p className="lead" dangerouslySetInnerHTML={{ __html: p.lead }} />
        <Blocks blocks={p.blocks} />
        <nav className="next" aria-label="Before and after">{before && way("Previous", before)}{after && way("Next", after)}</nav>
      </main>
      <nav className="toc" aria-label="On this page">
        {heads.length > 1 && <><h2>On this page</h2><Heads heads={heads} /></>}
        <h2>This page</h2>
        <ul><li><a href={at(path) + ".md"}>As Markdown</a></li></ul>
        <a className="made" href="https://final.marrowkit.com/">
          <img className="only-light" src={light} width={560} height={601} alt="" loading="lazy" />
          <img className="only-dark" src={dark} width={560} height={601} alt="" loading="lazy" />
          <b>Final</b>
          <span>All your coding agents in one native Mac app. Made with MarrowKit.</span>
        </a>
      </nav>
    </>
  )
}

/** The page's headings, with the one being read marked. */
function Heads({ heads }: { heads: { id: string; text: string }[] }) {
  const [now, setNow] = useState(heads[0].id)
  const list = useRef<HTMLUListElement>(null)
  const ids = heads.map((h) => h.id).join(" ")
  useEffect(() => {
    const all = ids.split(" ").flatMap((id) => document.getElementById(id) ?? [])
    const look = () => {
      const top = (h: Element) => h.getBoundingClientRect().top
      // The last headings never reach the top: at the page's end it is the one that was asked for, or the last.
      const end = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const asked = all.find((h) => "#" + h.id === location.hash && top(h) >= 0 && top(h) < innerHeight)
      const h = end ? asked ?? all.at(-1) : all.findLast((h) => top(h) < innerHeight / 4) ?? all[0]
      if (h) setNow(h.id)
    }
    look()
    addEventListener("scroll", look, { passive: true })
    addEventListener("resize", look)
    addEventListener("hashchange", look)
    return () => { removeEventListener("scroll", look); removeEventListener("resize", look); removeEventListener("hashchange", look) }
  }, [ids])
  useEffect(() => {
    // Only the list's own box moves: scrollIntoView would move the page too.
    const [box, a] = [list.current!.closest("nav")!, list.current!.querySelector("[aria-current]")]
    if (!a) return
    const [b, r] = [box.getBoundingClientRect(), a.getBoundingClientRect()]
    if (r.top < b.top) box.scrollTop -= b.top - r.top + 36
    else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 36
  }, [now])
  return <ul ref={list}>{heads.map((h) => <li key={h.id}><a href={"#" + h.id} aria-current={h.id === now ? "location" : undefined}>{h.text}</a></li>)}</ul>
}
