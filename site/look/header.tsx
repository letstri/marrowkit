import { lazy, Suspense, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from "react"
import { Button } from "./button"
import { Mark, type MarkName } from "./marks"
import { NavigationMenuLink as BareLink } from "@ui-sdk/react/navigation-menu"
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "./navigation-menu"

// The bar of a site: its mark, a few doors, and what stands at its end. A door leads out, or opens a panel of links; on a
// phone the same tree is a sheet. The site gives the tree and its own link, so this knows no page.

export type NavLink = { name: string; to: string; line?: string; mark?: MarkName }
export type Door = {
  name: string
  /** Where it leads with no script, and from the sheet's head. */
  to: string
  /** It leaves the site. */
  out?: boolean
  /** What its panel shows: a few links in columns, and a line at its foot. */
  menu?: { cols: number; links: NavLink[]; foot?: { words: string; link: NavLink } }
  /** All it holds, for the sheet: groups of links. */
  tree?: { name: string; links: NavLink[] }[]
}
/** The site's own link: an address inside the site goes by its router. */
export type LinkOf = ComponentType<{ to: string; className?: string; children?: ReactNode; onClick?: () => void; "aria-current"?: "page" | "true" }>

export type Props = { brand: string; doors: Door[]; /** The door the page shown is behind. */ here?: string; /** The page shown. */ path: string; link: LinkOf; /** At the bar's end, before the sheet's button: a search, a theme. */ children?: ReactNode }

export function Header({ brand, doors, here, path, link: Link, children }: Props) {
  // What a key opened does not move: the panel is there at once.
  const [keys, setKeys] = useState(false)
  return (
    <header className="bar">
      <div className="bar-in">
        <Link to="/" className="brand"><Mark name="brand" /><span>{brand}</span></Link>
        <div className="bar-wide" data-keys={keys || undefined} onKeyDownCapture={() => setKeys(true)} onPointerMoveCapture={() => keys && setKeys(false)}>
          <NavigationMenu aria-label="Site" className="bar-menu">
            <NavigationMenuList>
              {doors.map((d) => (
                <NavigationMenuItem key={d.name} value={d.name}>
                  {d.menu ? (
                    <>
                      <NavigationMenuTrigger data-here={d.name === here || undefined}>{d.name}</NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <ul className="menu-grid" style={{ "--cols": d.menu.cols } as CSSProperties}>
                          {d.menu.links.map((l, i) => (
                            <li key={l.to}>
                              <NavigationMenuLink render={<Link to={l.to} />} current={l.to === path}>
                                <span aria-hidden className={l.mark ? "menu-icon" : "menu-icon count"}>{l.mark ? <Mark name={l.mark} /> : i + 1}</span>
                                <span><span className="menu-name">{l.name}</span>{l.line && <span className="menu-line">{l.line}</span>}</span>
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                        {d.menu.foot && <p className="menu-foot"><span>{d.menu.foot.words}</span><BareLink render={<Link to={d.menu.foot.link.to} />}>{d.menu.foot.link.name} <Mark name="arrow" size={10} style={{ display: "inline", verticalAlign: "-1px" }} /></BareLink></p>}
                      </NavigationMenuContent>
                    </>
                  ) : (
                    <BareLink className="bar-door" render={d.out ? <a href={d.to} /> : <Link to={d.to} />} current={d.name === here}>{d.name}{d.out && <Mark name="out" size={10} style={{ opacity: 0.6 }} />}</BareLink>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          {/* With no script a door is a link to its first page. */}
          <nav className="bar-plain" aria-label="Site">{doors.map((d) => (d.out ? <a key={d.name} className="bar-door" href={d.to}>{d.name}</a> : <Link key={d.name} className="bar-door" to={d.to} aria-current={d.name === here ? "true" : undefined}>{d.name}</Link>))}</nav>
        </div>
        <div className="bar-end">
          {children}
          <Narrow key={path} brand={brand} doors={doors} here={here} path={path} link={Link} />
        </div>
      </div>
    </header>
  )
}

// The sheet is fetched as its button is first pressed: a wide window never asks for it.
const Sheet = lazy(() => import("./sheet"))

function Narrow(props: Omit<Props, "children">) {
  const [open, setOpen] = useState(false)
  const [asked, setAsked] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  // The keyboard goes back to the button as the sheet shuts: a browser that gives a pressed button no focus would leave it nowhere.
  const change = (to: boolean) => { setOpen(to); if (!to) button.current?.focus() }
  return (
    <>
      <Button ref={button} variant="ghost" size="icon" className="bar-narrow icon-button" aria-label="Menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => { setAsked(true); setOpen(true) }}><Mark name="menu" /></Button>
      {asked && <Suspense><Sheet {...props} open={open} onOpenChange={change} /></Suspense>}
    </>
  )
}
