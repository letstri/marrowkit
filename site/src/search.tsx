import { Suspense, lazy, useEffect, useState } from "react"
import { FIND } from "./early"
import { Mark } from "../look/marks"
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
      <a className="find" aria-label="Search" href={at("/components")} aria-keyshortcuts="Meta+K Control+K" aria-haspopup="dialog" onClick={(e) => { e.preventDefault(); window.__find.on = true; dispatchEvent(new Event(FIND)) }}>
        <Mark name="search" /><span>Search</span><kbd className="kbd" aria-hidden>⌘K</kbd>
      </a>
      {asked && <Suspense><Finder open={open} onOpenChange={setOpen} /></Suspense>}
    </>
  )
}