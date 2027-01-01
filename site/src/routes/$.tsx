import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { Suspense, use } from "react"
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
        {heads.length > 1 && <><h2>On this page</h2><ul>{heads.map((h) => <li key={h.id}><a href={"#" + h.id}>{h.text}</a></li>)}</ul></>}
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