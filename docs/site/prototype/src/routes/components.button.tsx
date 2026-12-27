import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Row } from "@/components/ui/layout"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { Chrome } from "../chrome"
import { Code } from "../code"
import data from "../gen/data.json"

export const Route = createFileRoute("/components/button")({ component: Page, head: () => ({ meta: [{ title: "Button · MarrowKit" }] }) })

const b = data.button
const variants = ["primary", "outline", "ghost", "destructive"] as const
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

// The contract's line for a kit function, a parameter a row: what it is in Blood, and on the web.
const types = Object.fromEntries([...b.kit.sigs[1].matchAll(/(?:mut |move )?(\w+): ([^,)]+(?:<[^>]+>)?)/g)].map((m) => [m[1], m[2]]))
const HOW: Record<string, string> = { enum: "the kit's variant by its name in lower case", press: "a handler and disabled, or a link", name: "a name for a screen reader; it may not be empty" }
const params = b.contract[2].trim().replace(/^\w+\(|\)$/g, "").split(", ").map((p) => {
  const [, name, to = "", kind = ""] = p.match(/^(\w+)(?: as ([\w-]+))?(?:: (\w+))?$/) ?? []
  const own = !to
  return { name, type: types[name] ?? "", to: own ? "" : to === "nothing" ? "nothing" : to, how: own ? "the desktop's own" : to === "nothing" ? "the web has nothing like it: a shared screen leaves it empty" : to === "children" ? "what stands between the tags" : HOW[kind] ?? "as it is" }
})

function Page() {
  const [presses, setPresses] = useState(0)
  return (
    <Chrome at="components">
      <div className="docs">
        <nav className="side" aria-label="Components">
          <h2>Components</h2>
          <ul>{data.components.map((c) => <li key={c.name}><a href={`/components/${c.name}`} aria-current={c.name === "button" ? "page" : undefined}>{c.title}</a></li>)}</ul>
        </nav>
        <main className="doc">
          <p className="crumb">Components</p>
          <h1>{b.title}</h1>
          <p className="lead">{b.description}</p>
          <ul className="facts">
            <li><b>web</b>{b.web.file.split("/").pop()}, {b.web.source.trim().split("\n").length} lines, on UI SDK's Button</li>
            <li><b>desktop</b>button(), button_named() in {b.kit.file.split("/").pop()}</li>
            <li><b>in shared screens</b>yes</li>
          </ul>

          <div className="pair">
            <div>
              <h3>Desktop <span>the kit's frame, as HTML</span></h3>
              <div className="stage"><div className="only-dark" dangerouslySetInnerHTML={{ __html: b.frames.dark.html }} /><div className="only-light" dangerouslySetInnerHTML={{ __html: b.frames.light.html }} /></div>
            </div>
            <div>
              <h3>Web <span>live</span></h3>
              <div className="stage web">
                <Row gap={4} align="center">{variants.map((v) => <Button key={v} variant={v} onClick={() => setPresses(presses + 1)}>{cap(v)}</Button>)}</Row>
                <Row gap={4} align="center">{variants.map((v) => <Button key={v} variant={v} disabled>{cap(v)}</Button>)}</Row>
                <Row gap={4} align="center">{variants.map((v) => <Button key={v} variant={v} size="sm">{cap(v)}</Button>)}</Row>
              </div>
            </div>
          </div>
          <Tabs defaultValue="react">
            <TabsList aria-label="The example's source">
              <TabsTab value="react">React</TabsTab>
              <TabsTab value="blood">Blood</TabsTab>
            </TabsList>
            <TabsPanel value="react"><Code file={b.example.file} text={b.example.source} /></TabsPanel>
            <TabsPanel value="blood"><Code file="examples/tasks/app/screens.blood" lines={`line ${b.shared.blood.n}`} text={b.shared.blood.text} /></TabsPanel>
          </Tabs>

          <h2 id="install">Install</h2>
          <Code text={"npx shadcn@latest add letstri/marrowkit/button"} />
          <p>On the desktop the button comes with the kit you copied: <code>kit/button.blood</code>.</p>

          <h2 id="parameters">Parameters</h2>
          <p>One line of <code>web/contract.marrow</code> says what each parameter of the kit's function is on the web. <code>marrow check-contract</code> fails the gate when the line and either side disagree.</p>
          <div className="scroll-x" tabIndex={0} role="region" aria-label="Parameters">
            <table>
              <thead><tr><th scope="col">Blood: button_named</th><th scope="col">Type</th><th scope="col">Web: Button</th><th scope="col">How it is written</th></tr></thead>
              <tbody>{params.map((p) => <tr key={p.name}><th scope="row"><code>{p.name}</code></th><td><code>{p.type}</code></td><td>{p.to ? <code>{p.to}</code> : ""}</td><td className="dim">{p.how}</td></tr>)}</tbody>
            </table>
          </div>
          <p>Web only: <code>chosen</code>, for one of several side by side; <code>render</code>, to make it a link; <code>className</code>.</p>

          <h2 id="keyboard">Keyboard</h2>
          <div className="scroll-x" tabIndex={0} role="region" aria-label="Keyboard">
            <table>
              <thead><tr><th scope="col">Key</th><th scope="col">Desktop</th><th scope="col">Web</th></tr></thead>
              <tbody>
                <tr><th scope="row"><kbd>Tab</kbd></th><td>One stop, ringed. A disabled button is no stop.</td><td>The same.</td></tr>
                <tr><th scope="row"><kbd>Space</kbd> <kbd>Enter</kbd></th><td>Presses it.</td><td>Presses it; a link is followed by Enter alone.</td></tr>
                <tr><th scope="row">A press</th><td>Rings nothing and gives the keyboard back to where typing was.</td><td>Rings nothing.</td></tr>
              </tbody>
            </table>
          </div>

          <h2 id="heard">What a screen reader hears</h2>
          <div className="pair">
            <div><h3>Desktop <span>the frame's own tree</span></h3><pre className="heard">{b.frames.dark.nodes.map((n) => `- ${n.role} "${n.name}"`).join("\n")}</pre></div>
            <div><h3>Web <span>buttons.aria.yml</span></h3><pre className="heard">{b.aria.split("\n").slice(0, 12).join("\n")}</pre></div>
          </div>
          <p className="note"><b>They differ.</b> On the desktop a disabled button is left out of the tree; on the web it is there and said to be disabled.</p>

          <h2 id="shared">In a shared screen</h2>
          <p>What you write once, and what <code>marrow</code> writes from it.</p>
          <Code file="examples/tasks/app/screens.blood" lines={`line ${b.shared.blood.n}`} text={b.shared.blood.text} />
          <Code file="screens.tsx, generated" text={b.shared.tsx} />

          <h2 id="look">Its look</h2>
          <p>The look is one object, <code>look</code>, at the top of the file, and the file is yours. Variants and sizes are data attributes, so plain CSS can select them.</p>
          <details><summary>{b.web.file}, whole</summary><Code text={b.web.source.trim()} /></details>
        </main>
        <nav className="toc" aria-label="On this page">
          <h2>On this page</h2>
          <ul>{[["install", "Install"], ["parameters", "Parameters"], ["keyboard", "Keyboard"], ["heard", "What a screen reader hears"], ["shared", "In a shared screen"], ["look", "Its look"]].map(([id, t]) => <li key={id}><a href={"#" + id}>{t}</a></li>)}</ul>
          <h2>This page</h2>
          <ul><li><a href="/components/button.md">As Markdown</a></li><li><a href="#">Source on GitHub</a></li></ul>
        </nav>
      </div>
    </Chrome>
  )
}
