import { createReadStream, existsSync, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"

// The built site as its host serves it: the same addresses, redirects and headers, read from the file the
// host reads, vercel.json, whose patterns here are plain regular expressions. The tests run on it:
// node host.ts <port>

type Rule = { source: string; has?: { type: "host"; value: string }[] }
const dir = join(import.meta.dirname, "dist/client")
const says = JSON.parse(readFileSync(join(dir, "vercel.json"), "utf8")) as { cleanUrls: true; trailingSlash: false; redirects: (Rule & { destination: string })[]; headers: (Rule & { headers: { key: string; value: string }[] })[] }
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".woff2": "font/woff2" }
const whole = (r: Rule) => new RegExp(`^${r.source}$`)

/** Where an address has moved: no .html and no slash at its end, then the file's own list. */
function moved(host: string, path: string): string | undefined {
  const clean = path.replace(/(\/index)?\.html$/, "").replace(/(.)\/$/, "$1") || "/"
  if (clean !== path) return clean
  const r = says.redirects.find((r) => whole(r).test(path) && (r.has ?? []).every((h) => h.value === host))
  return r && path.replace(whole(r), r.destination)
}

createServer((q, s) => {
  const url = new URL(q.url ?? "/", "http://site")
  const path = decodeURIComponent(url.pathname)
  const to = moved((q.headers.host ?? "").split(":")[0], path)
  if (to) return void s.writeHead(308, { location: to + url.search }).end()
  const at = normalize(join(dir, path))
  const file = [at, at + ".html", join(at, "index.html")].find((f) => f.startsWith(dir) && !/\/(vercel\.json|\.[^/]*)$/.test(f) && existsSync(f) && statSync(f).isFile())
  const name = file ?? join(dir, "404.html")
  const heads = says.headers.filter((r) => whole(r).test(path)).flatMap((r) => r.headers.map((h) => [h.key.toLowerCase(), h.value]))
  s.writeHead(file ? 200 : 404, { "content-type": TYPES[extname(name)] ?? "application/octet-stream", ...Object.fromEntries(heads) })
  createReadStream(name).pipe(s)
}).listen(Number(process.argv[2]), "127.0.0.1")
