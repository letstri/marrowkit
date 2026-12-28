import { Link, createFileRoute } from "@tanstack/react-router"
import { Suspense, use } from "react"
import { Blocks } from "../blocks"
import { head, page, site } from "../pages"
import { Specimen } from "../specimen"

export const Route = createFileRoute("/")({
  loader: async () => { await page("/") },
  head: () => head("/", "MarrowKit: make native desktop apps in Blood, and release them", site.about),
  component: () => <Suspense><Home /></Suspense>,
})

function Home() {
  const home = use(page("/")!)
  return (
    <main className="home" id="content">
      <div className="lede">
        <h1 className="display">{home.title}</h1>
        <div className="sub"><p>{home.line}</p><Blocks blocks={home.blocks.slice(0, 1)} /></div>
        <div className="acts">
          <Link className="button" to={"/start" as string}>Where it stands</Link>
          <Link className="button outline" to={"/components" as string}>Components</Link>
        </div>
        <p className="truth">{site.version} · macOS on Apple silicon · not open yet</p>
      </div>
      <Specimen />
      <div className="text read"><Blocks blocks={home.blocks.slice(1)} /></div>
    </main>
  )
}