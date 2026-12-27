import { Suspense, lazy, useEffect, useState } from "react"
import { FIND } from "./early"
import { at } from "./pages"

// Should it not come, the list of every component does.
const Finder = lazy(() => import("./finder").catch(() => { location.assign(at("/components")); return new Promise<never>(() => {}) }))

/** The bar's field: a link to every component until the page runs, then the door of the search, which is fetched as it is first opened. */
export function Search() {
  const [open, setOpen] = useState(false)
  const [asked, setAsked] = useState(false)
  useEffect(() => {
    // ⌘K is early.ts's, which may have heard it before this ran.
    const hear = () => { if (window.__find.on) setAsked(true); setOpen(window.__find.on) }
    if (window.__find.on) hear()
    addEventListener(FIND, hear)
    return () => removeEventListener(FIND, hear)
  }, [])
  return (
    <>
      <a className="find" href={at("/components")} aria-keyshortcuts="Meta+K Control+K" aria-haspopup="dialog" onClick={(e) => { e.preventDefault(); window.__find.on = true; dispatchEvent(new Event(FIND)) }}>
        <span>Search</span><kbd aria-hidden>⌘K</kbd>
        <svg viewBox="0 0 10 10" width={15} height={15} shapeRendering="crispEdges" fill="currentColor" aria-hidden><path d="M2 0h4v1h-4zM1 1h1v1h-1zM6 1h1v1h-1zM0 2h1v4h-1zM7 2h1v4h-1zM1 6h1v1h-1zM6 6h1v1h-1zM2 7h4v1h-4zM7 7h1v1h-1zM8 8h1v1h-1zM9 9h1v1h-1z" /></svg>
      </a>
      {asked && <Suspense><Finder open={open} onOpenChange={setOpen} /></Suspense>}
    </>
  )
}