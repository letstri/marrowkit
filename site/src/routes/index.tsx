import { Link, createFileRoute } from "@tanstack/react-router"
import { Suspense, use } from "react"
import { Button } from "@/components/ui/button"
import { Blocks } from "../blocks"
import { head, page, site } from "../pages"
import { Specimen } from "../specimen"

export const Route = createFileRoute("/")({
  loader: async () => { await page("/") },
  head: () => head("/", "MarrowKit: one screen, a desktop app and a web page", site.about),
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
          <Button render={<Link to={"/start/desktop" as string} />}>Start on the desktop</Button>
          <Button variant="outline" render={<Link to={"/start/web" as string} />}>Start on the web</Button>
        </div>
        <p className="truth">{site.version} · macOS on Apple silicon · the web · mobile not yet</p>
      </div>
      <Specimen />
      <div className="text read"><Blocks blocks={home.blocks.slice(1)} /></div>
    </main>
  )
}
