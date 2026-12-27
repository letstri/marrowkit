import { join } from "node:path"
import { files, made, out, root, run } from "./files.ts"

/** The registry as files, under /r: what shadcn's own command makes of registry.json. */
export const registry = () => made("registry", ["registry.json", "pnpm-lock.yaml", ...files("web/registry")], () => run(root, join(root, "node_modules/.bin/shadcn"), ["build", "registry.json", "-o", join(out, "public/r")]))
