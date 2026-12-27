import type { DrawnPage } from "../gen/draw.ts"
import all from "../.gen/site.json"

export const site = all
export type Entry = { path: string; title: string; line: string }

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
    links: [{ rel: "canonical", href: url }, { rel: "alternate", type: "text/markdown", href: (path === "/" ? "/index" : path) + ".md" }],
  }
}
