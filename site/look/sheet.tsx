import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog"
import type { RefObject } from "react"
import { Button } from "./button"
import type { Props } from "./header"
import { Mark } from "./marks"

/** A phone's menu: the same doors down the screen, the one the page is behind open, every page of it under its group. */
export default function Sheet({ brand, doors, here, path, link: Link, open, onOpenChange: setOpen, back }: Omit<Props, "children"> & { open: boolean; onOpenChange: (open: boolean) => void; back: RefObject<HTMLElement | null> }) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogBackdrop className="sheet-back" />
      {/* The keyboard goes back to the button as the sheet shuts: a browser that gives a pressed button no focus would leave it nowhere. */}
      <DialogContent className="sheet" aria-label="Menu" finalFocus={() => back.current}>
        <div className="sheet-head">
          <DialogTitle render={<h2 />}>{brand}</DialogTitle>
          <DialogClose render={<Button variant="ghost" size="icon" className="icon-button" aria-label="Close the menu" />}><Mark name="close" /></DialogClose>
        </div>
        <nav className="sheet-body" aria-label="Menu">
          {doors.map((d) => (d.tree ? (
            <details key={d.name} open={d.name === here || (!here && d === doors[0])}>
              <summary>{d.name}<Mark name="chevron" size={10} className="chev" /></summary>
              {d.tree.map((g) => (
                <section key={g.name} aria-label={g.name}>
                  {d.tree!.length > 1 && <h3>{g.name}</h3>}
                  <ul>{g.links.map((l) => <li key={l.to}><Link to={l.to} aria-current={l.to === path ? "page" : undefined} onClick={() => setOpen(false)}>{l.name}</Link></li>)}</ul>
                </section>
              ))}
            </details>
          ) : (
            <a key={d.name} className="sheet-out" href={d.to}>{d.name}<Mark name="out" size={10} style={{ opacity: 0.6 }} /></a>
          )))}
        </nav>
      </DialogContent>
    </Dialog>
  )
}
