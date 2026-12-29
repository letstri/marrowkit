import { existsSync } from "node:fs"
import { add, dep, layers } from "../site/gen/layers.ts"
import { done, forget, holds, join, read, root, run, same, tmp, writeFileSync } from "./lib.ts"

// site/pages/install.md does what it says: every fence marked typed=step is run in the order it stands, as it stands but for
// the address of the packages, what is marked typed=made is what they made, and typed=add is put under the line it stands below. A window is not opened: ./marrow dev is
// asked where its files are. What needs a person's account (typed=once) is not run. Then each package is added to a new
// program by the commands its page gives.
//   node proof/install.ts <address of a Git repository of this tree> <its commit>

const [url, rev] = process.argv.slice(2)
if (!url || !rev) throw new Error("proof/install.ts needs a repository's address and a commit")
const pin = /toolchain: "([^"]+)"/.exec(read(join(root, "workspace.blood")))![1]
// A new program pins no Blood, so it is told this tree's, whatever this machine's own is.
const env = { BLOOD_PKG_ALLOW_LOCAL: "1", BLOOD_TOOLCHAIN: pin }
const here = (text: string) => text.replace(/url: "https:[^"]+", branch: "main"/g, () => `url: "${url}", rev: "${rev}"`)
/** A command of the page, for this tree and not for what the address has today. */
const taken = (line: string) => line.replace(/https:\S+ (--path=\w+) --branch=main/, (_, path) => `${url} ${path} --rev=${rev}`)
const page = read(join(root, "site/pages/install.md")).replaceAll("{{figure blood}}", pin)
const fences = [...page.matchAll(/^```(\w+) typed=(step|made|add)(?: name=(\S+))?(?: [^\n]*?add="([^"]+)")?[^\n]*\n([^]*?)^```$/gm)]

let at = root, commands = 0
for (const [, lang, kind, name, start, text] of fences) {
  if (kind === "made") { same("package.blood is as the page shows it", read(join(at, "package.blood")).trim().replace(/url: "[^"]+", rev: "\w+"/g, ""), text.trim().replace(/url: "[^"]+", rev: "<commit>"/g, "")); continue }
  if (kind === "add") {
    const own = read(join(at, name)).split("\n"), shown = text.trim().split("\n"), n = shown.findIndex((l) => l.startsWith(start))
    const over = own.flatMap((l, i) => (l.trim() === shown[n - 1] ? [i] : []))
    same(`${name} has the line that "${start}" goes under, once`, over.length, 1)
    own.splice(over[0] + 1, 0, /^ */.exec(own[over[0]])![0] + shown[n])
    writeFileSync(join(at, name), own.join("\n"))
    continue
  }
  if (lang === "blood") { writeFileSync(join(at, name), text); continue }
  for (const line of text.trim().split("\n")) {
    commands++
    if (line.startsWith("cd ../")) at = join(tmp, line.slice(6))
    else if (line.startsWith("blood new ")) { run(["sh", "-c", line], tmp, env); at = tmp }
    else if (line.startsWith("cd ")) at = join(at, line.slice(3))
    else if (line.startsWith("examples/tasks/marrow new ../")) { run(["sh", "-c", `${line.replace("../", tmp + "/")} --kit ${url} --rev ${rev}`], root); same("a new app claims no address of the example's", /marrowkit-tasks|"Tasks"/.test(read(join(tmp, "notes/ship.blood")) + read(join(tmp, "notes/main.blood"))), false) }
    else if (line === "./marrow dev") holds("the app starts", run(["./marrow", "dev", "--where"], at, env).includes("fonts=true"))
    else {
      const said = run(["sh", "-c", taken(line)], at, env)
      if (line === "blood test") holds("the tests pass with what the page has a person change", said.includes("failed=0"), said)
      if (at.endsWith("/hello") && line === "blood run") holds("it prints what the page says", page.includes("It prints `" + said.trim() + "`"), said)
    }
  }
}
same("the page's commands were run", commands >= 8, true)
holds("the application finds its fonts out of its folder", /bundled=true.*fonts=true/.test(run([join(tmp, "notes/dist/Notes.app/Contents/MacOS/notes"), "--where"], "/")))
for (const [f] of page.matchAll(/^dist\/\S+/gm)) holds(f + " is there", existsSync(join(tmp, "notes", f)))
for (const [f] of page.matchAll(/^(?!dist)[\w.]+\/?(?=  )/gm)) holds(f + " is there", existsSync(join(tmp, "notes", f)))

for (const name of layers.flatMap((l) => l.parts.filter((p) => p.to.startsWith("/packages/") && p.code !== "marrow").map((p) => p.code!))) {
  const alone = join(tmp, "alone_" + name)
  run(["blood", "new", "alone_" + name], tmp, env)
  for (const line of add(name).split("\n")) run(["sh", "-c", taken(line)], alone, env)
  run(["blood", "check"], alone, env)
  const wrote = read(join(alone, "package.blood"))
  holds(name + " is added by the commands on its page, which write what it shows", [...here(dep(name)).matchAll(/"[^"]+"|\.\w+/g)].every(([w]) => wrote.includes(w)), wrote)
}
same("Launch Services keeps nothing of them", forget(), [])
done("the install page")
