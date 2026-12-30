import type { ReactNode } from "react"

/** The foot of a page: small words under one thin line, as wide as the page. A `<span className="grow" />` pushes what follows to the end. */
export function Footer({ children }: { children: ReactNode }) {
  return <footer className="foot"><div className="foot-in">{children}</div></footer>
}
