import { readFileSync } from "node:fs"
import { createServer } from "node:http"
import { join, normalize } from "node:path"

// The host of marrow's own files for proof/windows_pack.ps1: a folder with folders in it, on this machine alone.
const [folder, port] = process.argv.slice(2)
createServer((req, res) => {
  try { res.end(readFileSync(join(folder, normalize(decodeURIComponent(req.url!))))) } catch { res.writeHead(404).end() }
}).listen(Number(port), "127.0.0.1")
