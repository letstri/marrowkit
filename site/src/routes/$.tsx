import { createFileRoute, notFound } from "@tanstack/react-router"
import { Suspense, use } from "react"
import { Blocks } from "../blocks"
import { Side } from "../chrome"
import { head, page, site } from "../pages"

const clean = (splat = "") => "/" + splat.replace(/\/$/, "")
const every = site.side.flatMap((s) => s.pages)

/** Every page but the home page: what a person wrote and what is generated are drawn alike. */
export const Route = createFileRoute("/$")({
  loader: async ({ params }) => { const p = page(clean(params._splat)); if (!p) throw notFound(); await p },
  head: ({ params }) => { const p = every.find((p) => p.path === clean(params._splat)); return p ? head(p.path, `${p.title} · MarrowKit`, p.line) : { meta: [{ title: "Not found · MarrowKit" }] } },
  component: () => { const path = clean(Route.useParams()._splat); return <div className="docs"><Side path={path} /><Suspense><Doc key={path} path={path} /></Suspense></div> },
})

function Doc({ path }: { path: string }) {
  const p = use(page(path)!)
  const heads = p.blocks.flatMap((b) => ("h" in b && b.h === 2 ? [b] : []))
  const next = every[every.findIndex((e) => e.path === path) + 1]
  return (
    <>
      <main className="text doc" id="content">
        <p className="crumb">{p.section}</p>
        <h1>{p.title}</h1>
        <p className="lead">{p.line}</p>
        <Blocks blocks={p.blocks} />
        {next && <p className="next">Next: <a href={next.path}>{next.title}</a></p>}
      </main>
      <nav className="toc" aria-label="On this page">
        {heads.length > 1 && <><h2>On this page</h2><ul>{heads.map((h) => <li key={h.id}><a href={"#" + h.id}>{h.text}</a></li>)}</ul></>}
        <h2>This page</h2>
        <ul><li><a href={path + ".md"}>As Markdown</a></li><li><a href={`${site.repository}/blob/main/${p.from}`}>Its source</a></li></ul>
      </nav>
    </>
  )
}
