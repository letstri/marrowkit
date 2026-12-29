import { createHash } from "node:crypto"
import { readFileSync, readdirSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, relative, sep } from "node:path"
import { brotliCompressSync, constants, gzipSync } from "node:zlib"

// The server of the built site, in production and for the tests: files, all read as it starts, with
// clean addresses, headers, compression and a 404 page. It needs only Node.
//
//   PORT  3000 when it is not said      HOST  0.0.0.0      MK_BASE  the path it was built for, if any

/** Pages that are no more, and the nearest to each, which may name a heading. */
const GONE: Record<string, string> = {
  "/docs": "/start", "/layers": "/packages", "/limits": "/packages#known-limits", "/start/desktop": "/install", "/start/web": "/install", "/start/both": "/install",
  "/guides": "/start", "/guides/how": "/packages", "/core": "/guides/app", "/screens": "/guides/app", "/shells": "/guides/app", "/one-source": "/guides/app",
  "/guides/html-feel": "/packages/prim", "/guides/behaviour": "/packages/prim", "/guides/routing": "/packages/route", "/guides/testing": "/packages/probe", "/guides/reactivity": "/packages/rx", "/guides/data": "/packages/flow", "/guides/static-pages": "/packages/snap", "/guides/editing": "/packages/edit",
  "/guides/theming": "/components/theme", "/guides/motion": "/components/motion", "/guides/docking": "/components/dock", "/packages/marrow": "/marrow", "/packages/marrow/all": "/marrow",
  "/components/shown": "/components/attachment", "/components/sheet": "/components/preview", "/components/inline": "/components/rich-text", "/components/matched": "/components/highlight",
}
/** The same addresses, and each page as Markdown. */
export const MOVED: Record<string, string> = { ...GONE, ...Object.fromEntries(Object.entries(GONE).map(([from, to]) => [from + ".md", to.split("#")[0] + ".md"])) }

export const HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), geolocation=(), microphone=()",
  "strict-transport-security": "max-age=31536000",
  "content-security-policy": "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://eu.i.posthog.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
}
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".sh": "text/plain; charset=utf-8", ".ps1": "text/plain; charset=utf-8", ".xml": "application/xml", ".woff2": "font/woff2",
}

function serve() {
  const dir = join(import.meta.dirname, "dist/client"), base = (process.env.MK_BASE ?? "").replace(/\/$/, "")
  const home = new URL((JSON.parse(readFileSync(join(import.meta.dirname, "package.json"), "utf8")) as { homepage: string }).homepage)
  const files = new Map(readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && !f.name.startsWith(".")).map((f) => {
    const at = join(f.parentPath, f.name), body = readFileSync(at)
    return ["/" + relative(dir, at).split(sep).join("/"), { type: TYPES[extname(at)] ?? "application/octet-stream", body, tag: `"${createHash("sha256").update(body).digest("base64url").slice(0, 22)}"`, small: {} as Partial<Record<"br" | "gzip", Buffer>> }]
  }))
  const find = (path: string) => [path, path + ".html", path + "index.html"].find((f) => files.has(f))

  return createServer((q, s) => {
    const end = (status: number, headers: Record<string, string | number> = {}, body?: string | Buffer) => void s.writeHead(status, { ...HEADERS, ...headers }).end(q.method === "HEAD" ? undefined : body)
    if (q.method !== "GET" && q.method !== "HEAD") return end(405, { allow: "GET, HEAD" })
    const [asked, search] = /^([^?]*)(.*)$/s.exec(q.url ?? "/")!.slice(1)
    if (asked === "/health") return end(200, { "content-type": TYPES[".txt"], "cache-control": "no-store" }, "ok\n")
    let path: string
    try { path = decodeURIComponent(asked) } catch { return end(400) }
    if (q.headers.host?.split(":")[0] === "www." + home.host) return end(308, { location: home.origin + asked + search })
    if (path !== base && !path.startsWith(base + "/")) return end(404)
    path = path.slice(base.length) || "/"
    // No .html and no slash at the end of an address.
    const clean = path.replace(/(\/index)?\.html$/, "").replace(/(.)\/+$/, "$1") || "/"
    const to = MOVED[clean] ?? clean
    if (to !== path) { const [page, at] = to.split("#"); return end(308, { location: base + encodeURI(page).replace(/^\/+/, "/") + search + (at ? "#" + at : "") }) }

    const name = find(path) ?? "/404.html", f = files.get(name)!, found = name !== "/404.html"
    const headers: Record<string, string | number> = { "content-type": f.type, vary: "accept-encoding", "cache-control": !found ? "no-store" : name.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate" }
    if (found) headers.etag = f.tag
    if (found && q.headers["if-none-match"]?.split(/, */).some((t) => t.replace("W/", "") === f.tag)) return end(304, headers)
    let body: Buffer = f.body
    const takes = String(q.headers["accept-encoding"] ?? "")
    const how = /^(image\/png|font)/.test(f.type) ? undefined : /\bbr\b/.test(takes) ? "br" : /\bgzip\b/.test(takes) ? "gzip" : undefined
    if (how) {
      body = f.small[how] ??= how === "br" ? brotliCompressSync(f.body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }) : gzipSync(f.body)
      headers["content-encoding"] = how
    }
    end(found ? 200 : 404, { ...headers, "content-length": body.length }, body)
  })
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const server = serve().listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "0.0.0.0")
  process.on("SIGTERM", () => { server.close(); server.closeIdleConnections() })
}