import type { DrawnPage } from "../gen/draw.ts"
import all from "../.gen/site.json"

type Entry = { path: string; title: string; line: string; under?: boolean; /** Its place on the path from the beginning. */ step?: number }
export const site: { site: string; base: string; version: string; blood: string; about: string; side: { name: string; to: string; groups: { name: string; pages: Entry[] }[] }[]; doors: { name: string; to: string }[] } = all
/** The section a page is in, and the group of it. */
export const place = (path: string) => { for (const s of site.side) for (const g of s.groups) if (g.pages.some((p) => p.path === path)) return { section: s, group: g } }
/** What the bar names: the sections, and a page or two of them. */
export const doors = [...site.side, ...site.doors]
/** The one of them a page is behind. */
export const door = (path: string) => (site.doors.find((d) => d.to === path) ?? place(path)?.section)?.name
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
    void p.then((v) => { p!.status = "fulfilled"; p!.value = v })
  }
  return p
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