import { Link } from "@tanstack/react-router"
import { usePreference } from "@ui-sdk/react/preferences"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import data from "./gen/data.json"
import { theme } from "./theme"

const order = ["system", "light", "dark"] as const

function Theme() {
  const { value } = usePreference(theme)
  const next = order[(order.indexOf(value as (typeof order)[number]) + 1) % 3]
  return (
    <Button variant="ghost" size="sm" aria-label={`Theme: ${value}. Switch to ${next}`} onClick={() => theme.set(next)}>
      <span className="theme-mark" aria-hidden /><span className="theme-word" suppressHydrationWarning>{value[0].toUpperCase() + value.slice(1)}</span>
    </Button>
  )
}

export function Chrome({ at, children }: { at: "home" | "docs" | "components"; children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#content">Skip to the page</a>
      <header className="bar">
        <Link to="/" className="brand"><span className="brand-mark" aria-hidden /><span>MarrowKit</span></Link>
        <nav aria-label="Site" className="nav">
          <Button variant="ghost" size="sm" render={<a href="/docs/start/desktop" />}>Docs</Button>
          <Button variant="ghost" size="sm" chosen={at === "components"} render={<Link to="/components/button" />}>Components</Button>
          <Button variant="ghost" size="sm" render={<a href="/docs/compiler" />}>Compiler</Button>
        </nav>
        <span className="grow" />
        <button type="button" className="mk find" aria-keyshortcuts="Meta+K"><span>Search</span><kbd>⌘K</kbd></button>
        <Theme />
        <span className="version">{data.version}</span>
      </header>
      <div id="content">{children}</div>
      <footer className="foot">
        <span>MarrowKit {data.version}. MIT. Pinned to Blood 0.0.24; tested on macOS on Apple silicon and in Chromium, WebKit and Firefox.</span>
        <span className="grow" />
        <a href="/llms.txt">llms.txt</a><a href="/index.md">This page as Markdown</a><a href="/changelog">Changelog</a>
      </footer>
    </>
  )
}
