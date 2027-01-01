import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs"
import { figure } from "../site/gen/figures.ts"
import { add, dep, PACKAGES, whole } from "../site/gen/layers.ts"
import { done, forget, holds, installed, join, ran, read, root, run, same, tmp, writeFileSync } from "./lib.ts"

// The path of the site does what it says. Its pages (site/pages, those with a step) are followed in one folder in their order: every
// fence marked typed=step is run as it stands but for where MarrowKit comes from, and where a page shows the files
// of a step, {{files <step>}}, they are put in the app. A window is not opened: at "blood run" the app is checked and built. What needs a
// person's account (typed=once) is not run. Then the pages beside the path that have steps of their own, and each package,
// added to a new program by the command its page gives.
//   node proof/install.ts <address of a Git repository of this tree> <its commit>

const [url, rev] = process.argv.slice(2)
if (!url || !rev) throw new Error("proof/install.ts needs a repository's address and a commit")
const pin = /toolchain: "([^"]+)"/.exec(read(join(root, "workspace.blood")))![1]
// A new program pins no Blood, so it is told this tree's, whatever this machine's own is.
const kit = installed(url, rev)
const env = Object.assign(kit.env, { BLOOD_TOOLCHAIN: pin })
const here = (text: string) => text.replace(/url: "https:[^"]+", rev: "\w+"/g, () => `url: "${url}", rev: "${rev}"`)
/** Blood's command for a package as a page gives it, of this tree and not of what is published. */
const local = (line: string) => line.replace(/^blood pkg add https:\S+ (--path=\w+) --rev=\w+/, (_, path) => `blood pkg add ${url} ${path} --rev=${rev}`)
/** The installed marrow: in an app its own ./marrow, elsewhere the part that needs none. */
function marrow(words: string[]) {
  const said = existsSync(join(at, "marrow")) ? ran(["./marrow", ...words], at, env) : kit.marrow(at, ...words)
  holds("marrow " + words.join(" "), said.code === 0, said.out)
}

let at = tmp, commands = 0
/** Follows a page: its commands, the files it shows, and what it says they leave in dist. */
function follow(name: string) {
  const page = read(join(root, "site/pages", name)).replaceAll("{{figure blood}}", pin)
  for (const [, step, lang, file, text, lib] of page.matchAll(/^\{\{files ([\w-]+)\}\}$|^```(\w+) typed=step(?: name=(\S+))?\n([^]*?)^```$|^\{\{adding (\w+)\}\}$/gm)) {
    if (lib) { commands++; run(["sh", "-c", local(add(lib))], at, env); continue }
    if (step) { cpSync(join(root, "examples/path", step), at, { recursive: true }); continue }
    if (lang === "blood") { writeFileSync(join(at, file), text); continue }
    for (const line of text.trim().split("\n")) {
      commands++
      if (line.startsWith("cd ")) at = join(at, line.slice(3))
      else if (line.startsWith("blood new ")) run(["sh", "-c", line], (at = tmp), env)
      else if (line.startsWith("marrow new ")) {
        at = tmp
        marrow(line.split(" ").slice(1))
        same(`${name} names all that is in the new folder`, readdirSync(join(tmp, line.split(" ")[2])).filter((f) => f !== ".git" && !page.includes(f)), [])
      }
      else if (line.startsWith("marrow ")) marrow(line.split(" ").slice(1))
      else if (line === "blood run" && /ui\.WindowHost|provide \{ Desktop/.test(read(join(at, "main.blood")))) { run(["blood", "check"], at, env); run(["blood", "build", "-o", join(tmp, "window")], at, env) }
      else {
        const said = run(["sh", "-c", local(line)], at, env)
        if (line === "blood test") holds("the tests pass, and there are some", said.includes("failed=0") && /passed=[1-9]/.test(said), said)
        if (line === "blood run") holds("it prints what the page says", page.includes("It prints `" + said.trim() + "`"), said)
      }
    }
  }
  if (at === tmp) return
  for (const [f] of page.matchAll(/^(?:dist\/\S+|[\w.]+\/?(?=  ))/gm)) if (name !== "start/updates.md") holds(`${name}: ${f} is there`, existsSync(join(at, f)))
}

const pages = readdirSync(join(root, "site/pages"), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".md"))
const said = (f: string, key: string) => new RegExp(`^${key}: (.+)$`, "m").exec(read(join(root, "site/pages", f)).split("\n---\n")[0])?.[1]
const path = pages.filter((f) => said(f, "step")).sort((a, b) => Number(said(a, "order")) - Number(said(b, "order")))
for (const f of path) follow(f)
const steps = readdirSync(join(root, "examples/path"))
same("the path shows every step of examples/path, in order", path.flatMap((f) => [...read(join(root, "site/pages", f)).matchAll(/^\{\{files ([\w-]+)\}\}$/gm)].map((m) => m[1])), steps.sort())
same("the path's commands were run", commands >= 16, true)
// A library added by Blood's line stands beside what marrow added for the components: one commit, and one copy of each package.
const notes = read(join(tmp, "notes/package.blood")), locked = [...read(join(tmp, "notes/package.lock")).matchAll(/^\s*name: "([\w.]+)"$/gm)].map((m) => m[1])
same("every package of MarrowKit in the app is of one commit", [...new Set([...notes.matchAll(/rev: "(\w+)"/g)].map((m) => m[1]))], [rev])
same("the app has one copy of each package", locked.length, new Set(locked).size)
holds("the libraries of the path and of the components are there", ["native", "async", "router", "prim", "hotkeys"].every((n) => locked.includes(n)), locked.join(" "))
const app = join(tmp, "notes/dist/Notes.app")
run(["codesign", "--verify", "--strict", "--deep", app])
same("it opens on the macOS the site says, and no older", [run(["plutil", "-extract", "LSMinimumSystemVersion", "raw", join(app, "Contents/Info.plist")]).trim(), /minos (\S+)/.exec(run(["vtool", "-show-build", join(app, "Contents/MacOS/notes")]))![1]], Array(2).fill(`${figure("macos")}.0`))

const beside = pages.filter((f) => !path.includes(f) && read(join(root, "site/pages", f)).includes(" typed=step"))
for (const f of beside) follow(f)

// The first program of a library's page, and what the page says it prints. The one that asks a weather service is answered by a stand-in for
// curl, with the page's own words: no proof opens a network, and what the stand-in is not asked for word by word fails.
const printed: string[] = []
mkdirSync(join(tmp, "weather"))
writeFileSync(join(tmp, "weather/curl"), `#!/bin/sh\n[ "$*" = "-fsS https://wttr.in/Kyiv?format=%t" ] && printf '+6\\302\\260C'\n`, { mode: 0o755 })
function begins(name: string, at: string) {
  // native's pages are the system's, and what only MarrowKit stands on has none.
  const page = join(root, "site/pages/packages", name + ".md"), [, file, rest] = /^```blood file=(\S+) name=main\.blood\n```\n([^]*?)^## /m.exec(existsSync(page) ? read(page) : "") ?? []
  if (!file) return
  const text = read(join(root, file)), says = /^```sh typed=once\nblood run\n```\n[^]*?^```text typed=tree\n([^]*?)^```$/m.exec(rest)?.[1]
  // The page's program has a name of its own.
  writeFileSync(join(at, "main.blood"), text.replace(/^namespace \w+$/m, "namespace alone_" + name))
  if (says === undefined) { run(["blood", "check"], at, env); return }
  same(name + "'s first program prints what its page says", ran(["blood", "run"], at, { ...env, PATH: join(tmp, "weather") + ":" + process.env.PATH }), { code: 0, out: says })
  printed.push(name)
}

for (const name of PACKAGES) {
  const alone = join(tmp, "alone_" + name)
  run(["blood", "new", "alone_" + name], tmp, env)
  // Every line its page gives, as it gives them.
  for (const l of whole(name)) run(["sh", "-c", local(l)], alone, env)
  run(["blood", "check"], alone, env)
  const wrote = read(join(alone, "package.blood"))
  holds(name + " is added by the command on its page, which writes what it shows", [...here(dep(name)).matchAll(/"[^"]+"|\.\w+/g)].every(([w]) => wrote.includes(w)), wrote)
  begins(name, alone)
}
same("the first programs that print are run", printed.sort(), ["async", "form", "router", "updater"])
same("Launch Services keeps nothing of them", forget(), [])
done("the path")
