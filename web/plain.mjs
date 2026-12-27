// Compiles the components' own classes to registry/styles/marrowkit.plain.css, the look of an app
// without Tailwind. `node plain.mjs <file>` writes there instead, which is how the gate finds it stale.
import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const styles = join(import.meta.dirname, "registry", "styles")
const out = process.argv[2] ?? join(styles, "marrowkit.plain.css")
const tmp = mkdtempSync(join(tmpdir(), "mk-plain-"))
try {
  const raw = join(tmp, "raw.css")
  execFileSync(join(import.meta.dirname, "node_modules", ".bin", "tailwindcss"), ["-i", join(styles, "plain.entry.css"), "-o", raw], { stdio: ["ignore", "ignore", "inherit"], cwd: import.meta.dirname })
  writeFileSync(out, `/* MarrowKit's look as one plain stylesheet, compiled from the components' own classes. Generated: do not edit.
   Everything is in the layer "marrowkit", so any style of yours that is in no layer wins. */
@layer marrowkit {
${readFileSync(raw, "utf8").trimEnd()}
}
`)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
