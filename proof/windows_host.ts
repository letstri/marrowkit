import { createReadStream, statSync } from "node:fs"
import { createServer } from "node:http"
import { basename, join } from "node:path"

// The host of a release for proof/windows_update.ps1: a folder served on this machine alone, a file from any byte of it.
//   node proof/windows_host.ts <folder> <port>
const [folder, port] = process.argv.slice(2)
createServer((req, res) => {
  const at = join(folder, basename(decodeURIComponent(req.url!)))
  let size = 0
  try { size = statSync(at).size } catch { res.writeHead(404).end(); return }
  const from = Number(/^bytes=(\d+)-$/.exec(req.headers.range ?? "")?.[1] ?? 0)
  if (from >= size) { res.writeHead(416).end(); return }
  res.writeHead(from ? 206 : 200, { "content-length": size - from, ...(from ? { "content-range": `bytes ${from}-${size - 1}/${size}` } : {}) })
  createReadStream(at, { start: from }).pipe(res)
}).listen(Number(port), "127.0.0.1")
