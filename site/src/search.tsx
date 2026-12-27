import { Suspense, lazy, useEffect, useState } from "react"

const Finder = lazy(() => import("./finder"))

/** The bar's field: a link to every component until the page runs, then the door of the search, which is fetched as it is first opened. */
export function Search() {
  const [open, setOpen] = useState(false)
  const [asked, setAsked] = useState(false)
  const show = () => { setAsked(true); setOpen(true) }
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") { e.preventDefault(); show() } }
    addEventListener("keydown", key)
    return () => removeEventListener("keydown", key)
  }, [])
  return (
    <>
      <a className="find" href="/components" aria-keyshortcuts="Meta+K Control+K" aria-haspopup="dialog" onClick={(e) => { e.preventDefault(); show() }}><span>Search</span><kbd aria-hidden>⌘K</kbd></a>
      {asked && <Suspense><Finder open={open} onOpenChange={setOpen} /></Suspense>}
    </>
  )
}
