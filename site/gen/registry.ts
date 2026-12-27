import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { itemAt } from "./address.ts"
import { files, made, out, root, run } from "./files.ts"

/** The registry as files, under /r: what shadcn's own command makes of registry.json. An item that needs
    another names it by its address on GitHub there, and by its file here. */
export const registry = () => made("registry", ["registry.json", "package.json", "pnpm-lock.yaml", "site/gen/registry.ts", ...files("web/registry")], async () => {
  await run(root, join(root, "node_modules/.bin/shadcn"), ["build", "registry.json", "-o", join(out, "public/r")])
  for (const f of files("site/.gen/public/r")) {
    const at = join(root, f)
    writeFileSync(at, readFileSync(at, "utf8").replace(/"letstri\/marrowkit\/([\w-]+)"/g, (_, name: string) => JSON.stringify(itemAt(name))))
  }
})
