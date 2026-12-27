import { execFile } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

/** The repository, and the folder everything here is written to; Git knows nothing of it. */
export const root = fileURLToPath(new URL("../../", import.meta.url))
export const out = join(root, "site/.gen")

export const read = (path: string) => readFileSync(join(root, path), "utf8")
export const there = (path: string) => existsSync(join(root, path))

/** Every file under some folders, but for what a build or a test leaves there. */
export function files(...from: string[]): string[] {
  return from.flatMap((dir) => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((f) => {
    const at = join(dir, f.name)
    if (f.isFile()) return [at]
    return f.isDirectory() && !/^(node_modules|dist|test-results|\..*)$/.test(f.name) ? files(at) : []
  })).sort()
}

/** Writes a file only when it says something else, so a dev server reloads only what changed. */
export function put(path: string, text: string) {
  const at = join(out, path)
  if (existsSync(at) && readFileSync(at, "utf8") === text) return
  mkdirSync(dirname(at), { recursive: true })
  writeFileSync(at, text)
}

/** Makes something again only when one of its inputs changed since. */
export async function made(name: string, inputs: string[], make: () => Promise<void>) {
  const sum = createHash("sha256")
  for (const f of inputs) sum.update(f).update("\0").update(readFileSync(join(root, f)))
  const [now, at] = [sum.digest("hex"), join(out, name + ".inputs")]
  if (existsSync(at) && readFileSync(at, "utf8") === now) return
  console.log(`site: ${name}`)
  await make()
  put(name + ".inputs", now)
}

export function run(cwd: string, command: string, args: string[], env: Record<string, string> = {}) {
  return new Promise<void>((done, failed) => {
    execFile(command, args, { cwd, env: { ...process.env, ...env }, maxBuffer: 1 << 26 }, (wrong, said, err) => (wrong ? failed(new Error(`${command} ${args.join(" ")}\n${said}${err}`)) : done()))
  })
}
