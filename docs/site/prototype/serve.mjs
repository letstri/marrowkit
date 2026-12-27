import http from "node:http"; import fs from "node:fs"; import path from "node:path"
const root = path.join(path.dirname(new URL(import.meta.url).pathname), "dist/client")
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml" }
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname)
  let f = path.join(root, p)
  if (!f.startsWith(root)) { res.writeHead(403).end(); return }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html")
  if (!fs.existsSync(f)) { res.writeHead(404).end("not found"); return }
  res.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(res)
}).listen(4477, "127.0.0.1", () => console.log("serving on 4477"))
