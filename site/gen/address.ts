import { read } from "./files.ts"

/** Where the site is: registry.json's homepage, the one place that says it. */
export const site = (JSON.parse(read("registry.json")) as { homepage: string }).homepage
/** Where the repository is: package.json's. */
export const repository = (JSON.parse(read("package.json")) as { repository: string }).repository
/** What a Blood manifest fetches of it: package.json's config.ref. The day there is a tag this is `tag: "v…"`. */
export const ref = (JSON.parse(read("package.json")) as { config: { ref: string } }).config.ref
/** A registry item as shadcn's command takes it: a file of this site. */
export const itemAt = (name: string) => `${site}/r/${name}.json`
/** Text of the repository as a page prints it: with what a manifest fetches today, and the registry's own address. */
export const addressed = (text: string) => text.replace(/\btag: "v[\d.]+"/g, () => ref).replace(/<registry>\/([\w-]+)/g, (_, name: string) => itemAt(name))
