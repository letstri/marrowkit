import { createReadStream, existsSync, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"

// The built site as its host serves it: the same addresses, redirects and headers, read from the files
// the host reads (_headers, _redirects). The tests run on it: node host.ts <port>

const dir = join(import.meta.dirname, "dist/client")
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".woff2": "font/woff2" }
const rules = readFileSync(join(dir, "_headers"), "utf8").split(/\n(?=\/)/).map((r) => {
  const [path, ...heads] = r.trim().split("\n")
  return { path: new RegExp("^" + path.replace(/[.]/g, "\\.").replace("*", ".*") + "$"), heads: heads.map((h) => h.trim().split(/: (.*)/)).map(([k, v]) => [k.toLowerCase(), v]) }
})
const moved = new Map(readFileSync(join(dir, "_redirects"), "utf8").trim().split("\n").map((l): [string, string] => { const [from, to] = l.split(" "); return [from, to] }))

createServer((q, s) => {
  const path = decodeURIComponent(new URL(q.url ?? "/", "http://site").pathname)
  const to = moved.get(path) ?? (path !== "/" && path.endsWith("/") && !path.startsWith("/play/") ? path.slice(0, -1) : undefined)
  if (to) return void s.writeHead(301, { location: to }).end()
  const at = normalize(join(dir, path))
  const file = [at, at + ".html", join(at, "index.html")].find((f) => f.startsWith(dir) && !/\/_(headers|redirects)$/.test(f) && existsSync(f) && statSync(f).isFile())
  const name = file ?? join(dir, "404.html")
  s.writeHead(file ? 200 : 404, { "content-type": TYPES[extname(name)] ?? "application/octet-stream", ...Object.fromEntries(rules.filter((r) => r.path.test(path)).flatMap((r) => r.heads)) })
  createReadStream(name).pipe(s)
}).listen(Number(process.argv[2]), "127.0.0.1")
