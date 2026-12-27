import { read } from "./files.ts"

/** Where the site is: registry.json's homepage, the one place that says it. */
export const site = (JSON.parse(read("registry.json")) as { homepage: string }).homepage
/** Where the repository is: package.json's. */
export const repository = (JSON.parse(read("package.json")) as { repository: string }).repository
/** The registry as shadcn's command names it: the repository's owner and name. */
export const registryName = new URL(repository).pathname.slice(1)
