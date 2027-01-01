import type { DrawnPage } from "../gen/draw.ts"
import all from "../.gen/site.json"
import type { Door } from "../look/header.tsx"

type Entry = { path: string; title: string; line: string; under?: boolean }
export const site: { site: string; base: string; version: string; blood: string; about: string; side: { name: string; to: string; groups: { name: string; pages: Entry[] }[] }[]; doors: Door[]; github: string } = all as never
/** The section a page is in, and the group of it. */
export const place = (path: string) => { for (const s of site.side) for (const g of s.groups) if (g.pages.some((p) => p.path === path)) return { section: s, group: g } }
/** The door of the bar a page is behind. */
export const door = (path: string) => place(path)?.section.name
/** An address of the site under the path it is served under. */
export const at = (path: string) => all.base + path

const files = import.meta.glob<DrawnPage>("../.gen/pages/**/*.json", { import: "default" })
type Held = Promise<DrawnPage> & { status?: string; value?: DrawnPage }
const held = new Map<string, Held>()

/** A page's text, a file of its own. Once it is here React reads it at once: the marks on the promise
    are the ones `use` looks for, so a page is in the HTML and is not sent a second time beside it. */
export const there = (path: string) => `../.gen/pages${path === "/" ? "/index" : path}.json` in files
export function page(path: string): Promise<DrawnPage> | undefined {
  const file = files[`../.gen/pages${path === "/" ? "/index" : path}.json`]
  if (!file) return
  let p = held.get(path)
  if (!p) {
    p = file()
    held.set(path, p)
    // One that did not come is asked for again the next time.
    p.then((v) => { p!.status = "fulfilled"; p!.value = v }, () => held.delete(path))
  }
  return p
}

// The address this tab began with, until it goes to another.
let first = typeof window === "undefined" ? undefined : window.location.pathname
/** The page a link leads to. Its file may be gone, since the site was put out anew while this tab stood open, or not
    answer: then the browser goes there by itself, for the address is a whole page too. Not for a page that the tab
    began with, which would only begin again. `ahead`: a link that the pointer is over, which may fail unseen. */
export async function arrive(path: string, ahead: boolean) {
  const p = page(path)
  if (!p || typeof window === "undefined" || ahead) return p
  if (at(path) === first) return p
  first = undefined
  let timer = 0
  try { return await Promise.race([p, new Promise<never>((_, late) => { timer = window.setTimeout(() => late(new Error("late")), 3000) })]) } catch {
    window.location.assign(at(path))
    return new Promise<never>(() => {})
  } finally { clearTimeout(timer) }
}

/** What a browser's tab, a search and a shared link say of a page. */
export function head(path: string, title: string, line: string) {
  const url = site.site + path
  return {
    meta: [
      { title }, { name: "description", content: line },
      { property: "og:title", content: title }, { property: "og:description", content: line }, { property: "og:url", content: url }, { property: "og:type", content: "website" },
      { property: "og:site_name", content: "MarrowKit" }, { property: "og:image", content: site.site + "/picture.png" }, { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }, { rel: "alternate", type: "text/markdown", href: at(path === "/" ? "/index" : path) + ".md" }],
  }
}