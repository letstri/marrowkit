import { Link, createFileRoute } from "@tanstack/react-router"
import { Suspense, use } from "react"
import { buttonVariants } from "../../look/button"
import { Blocks } from "../blocks"
import { head, page, site } from "../pages"
import { Specimen } from "../specimen"

export const Route = createFileRoute("/")({
  loader: async () => { await page("/") },
  head: () => head("/", "MarrowKit: everything around your Blood desktop app", site.about),
  component: () => <Suspense><Home /></Suspense>,
})

function Home() {
  const home = use(page("/")!)
  return (
    <main className="home" id="content">
      <div className="hero">
        <h1 className="hero-title">{home.title}</h1>
        <div className="hero-side">
          <p className="hero-line">{home.line}</p>
          <Blocks blocks={home.blocks.slice(0, 2)} />
          <div className="acts">
            <Link className={buttonVariants({ size: "lg" })} to={"/install" as string}>Start</Link>
            <Link className={buttonVariants({ variant: "outline", size: "lg" })} to={"/components" as string}>Components</Link>
          </div>
          <p className="truth">{site.version} · macOS, Linux · <Link to={"/packages" as string} hash="known-limits">Windows early</Link> · Blood {site.blood}</p>
        </div>
      </div>
      <Specimen />
      <div className="text read"><Blocks blocks={home.blocks.slice(2)} /></div>
    </main>
  )
}
