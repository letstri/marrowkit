import { Link, createFileRoute } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Chrome } from "../chrome"
import { Code } from "../code"
import data from "../gen/data.json"
import { Specimen } from "../specimen"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
  return (
    <Chrome at="home">
      <main className="home">
        <div className="lede">
          <h1 className="display">One screen in Blood becomes a desktop app and a web page.</h1>
          <p className="sub">MarrowKit is a kit for building interfaces from one source. You write the logic and the screens once. The desktop compiles them as they are; for the web, <code>marrow</code>, the kit's compiler, writes the React you would have written. Both run below.</p>
          <div className="acts">
            <Button render={<a href="/docs/start/desktop" />}>Start on the desktop</Button>
            <Button variant="outline" render={<a href="/docs/start/web" />}>Start on the web</Button>
          </div>
          <p className="truth">{data.version} · macOS on Apple silicon · the web · mobile not yet</p>
        </div>

        <Specimen />

        <div className="read">
          <section aria-labelledby="how">
            <h2 id="how">Three kinds of file</h2>
            <p>An app is a core, its screens and a thin shell for each platform. The rule that keeps it honest: a screen computes nothing. It shows the fields of its view model and puts messages on controls, so the same file reads the same on every platform.</p>
            <div className="scroll-x" tabIndex={0} role="region" aria-label="The three kinds of file">
              <table className="files">
                <thead><tr><th scope="col">File</th><th scope="col">Holds</th><th scope="col">Desktop</th><th scope="col">Web</th></tr></thead>
                <tbody>
                  <tr><th scope="row"><code>core.blood</code></th><td>State, messages, effects, view models. No window, no page.</td><td>compiled</td><td>compiled to WebAssembly, with its types as TypeScript</td></tr>
                  <tr><th scope="row"><code>screens.blood</code></th><td>Functions from a view model to kit components.</td><td>compiled</td><td>translated to TSX</td></tr>
                  <tr><th scope="row">shell</th><td>Window or router, storage, network.</td><td>about 95 lines of Blood</td><td>about 95 lines of TypeScript</td></tr>
                </tbody>
              </table>
            </div>
            <p><a href="/docs/one-source">How one source becomes two apps</a></p>
          </section>

          <section aria-labelledby="start">
            <h2 id="start">Start</h2>
            <div className="two">
              <div>
                <h3>On the desktop</h3>
                <p>A Blood package fetched from Git, and the kit copied into your app.</p>
                <Code file="package.blood" text={`Dep { name: "marrowkit", source: .Git { url: "…/marrowkit.git", tag: "v${data.version}", path: "desktop/all" } }`} />
                <Code text={"blood pkg lock\nblood run"} />
              </div>
              <div>
                <h3>On the web</h3>
                <p>Components arrive as files through the shadcn CLI. No Blood is needed for the web kit alone.</p>
                <Code text={"npx shadcn@latest init --base ui-sdk --preset nova\nnpx shadcn@latest add letstri/marrowkit/marrowkit\nnpx shadcn@latest add letstri/marrowkit/button"} />
              </div>
            </div>
          </section>

          <section aria-labelledby="state">
            <h2 id="state">What is there, and what is not</h2>
            <div className="two">
              <div>
                <h3>Works, with tests</h3>
                <ul className="plain">
                  <li>Desktop: seven packages and a component kit, on macOS on Apple silicon.</li>
                  <li>Web: seventeen components on UI SDK, with Tailwind 4 or on one plain stylesheet.</li>
                  <li>The compiler: tokens, types, a typed binding to the core, and screens as TSX.</li>
                  <li>Dark and light, Reduce Motion, forced colours, right to left, 320 px wide.</li>
                </ul>
              </div>
              <div>
                <h3>Not yet</h3>
                <ul className="plain">
                  <li>Mobile. Blood has iOS and Android hosts; nothing here was run on them.</li>
                  <li>Intel Macs, Windows and Linux on the desktop.</li>
                  <li>In a shared screen: a choice of several, <code>match</code>, plain text, a box's own width.</li>
                  <li>A release. Version {data.version} has no tag and no package in a registry.</li>
                </ul>
              </div>
            </div>
          </section>

          <section aria-labelledby="parts">
            <h2 id="parts">Components</h2>
            <ul className="index">
              {data.components.map((c) => (
                <li key={c.name}>{c.name === "button" ? <Link to="/components/button">{c.title}</Link> : <a href={`/components/${c.name}`}>{c.title}</a>}<span>{c.description}</span></li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </Chrome>
  )
}
