import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

/** The repository, and the folder everything here is written to; Git knows nothing of it. */
export const root = fileURLToPath(new URL("../../", import.meta.url))
export const out = join(root, "site/.gen")

export const read = (path: string) => readFileSync(join(root, path), "utf8")
export const there = (path: string) => existsSync(join(root, path))

/** Where the site is, from its package.json, and the path it is served under: none, or MK_BASE ("/docs"). */
export const base = (process.env.MK_BASE ?? "").replace(/\/$/, "")
export const home = (JSON.parse(read("site/package.json")) as { homepage: string }).homepage
export const site = home + base

/** marrow's installers, at the root of the site once they lie in site/. No page names them before. */
export const installers = ["install.sh", "install.ps1"].filter((f) => there("site/" + f))

/** Every file under some folders, but for what a build or a test leaves there. */
export function files(...from: string[]): string[] {
  return from.flatMap((dir) => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((f) => {
    const at = join(dir, f.name)
    if (f.isFile()) return [at]
    return f.isDirectory() && !/^(node_modules|dist|test-results|\..*)$/.test(f.name) ? files(at) : []
  })).sort()
}

/** The sources of some folders, without their tests. */
export const sources = (...from: string[]) => files(...from).filter((f) => f.endsWith(".blood") && !/_tests\.blood$|package\.blood$/.test(f))

/** Writes a file only when it says something else, so a dev server reloads only what changed. */
export function put(path: string, text: string) {
  const at = join(out, path)
  if (existsSync(at) && readFileSync(at, "utf8") === text) return
  mkdirSync(dirname(at), { recursive: true })
  writeFileSync(at, text)
}
