import { existsSync } from "node:fs"
import { dep, layers } from "../site/gen/layers.ts"
import { done, forget, holds, join, mkdirSync, read, root, run, same, tmp, writeFileSync } from "./lib.ts"

// site/pages/install.md does what it says: every fence marked typed=step is run in the order it stands, as it stands but for
// the address of the packages, and what is marked typed=made is what they made. A window is not opened: ./marrow dev is
// asked where its files are. What needs a person's account (typed=once) is not run. Then each package is taken alone by the
// lines its page gives.
//   node proof/install.ts <address of a Git repository of this tree> <its commit>

const [url, rev] = process.argv.slice(2)
if (!url || !rev) throw new Error("proof/install.ts needs a repository's address and a commit")
const env = { BLOOD_PKG_ALLOW_LOCAL: "1" }
const pin = /toolchain: "([^"]+)"/.exec(read(join(root, "workspace.blood")))![1]
const here = (text: string) => text.replace(/url: "https:[^"]+", branch: "main"/g, () => `url: "${url}", rev: "${rev}"`)
const page = read(join(root, "site/pages/install.md")).replaceAll("{{figure blood}}", pin)
const fences = [...page.matchAll(/^```(\w+) typed=(step|made)(?: name=(\S+))?[^\n]*\n([^]*?)^```$/gm)]

let at = root, commands = 0
for (const [, lang, kind, name, text] of fences) {
  if (kind === "made") { same("package.blood is as the page shows it", read(join(at, "package.blood")).trim().replace(/url: "[^"]+", rev: "\w+"/, ""), text.trim().replace(/url: "[^"]+", rev: "<commit>"/, "")); continue }
  if (lang === "diff") { writeFileSync(join(tmp, "step.diff"), `--- ${name}\n+++ ${name}\n${text}`); run(["patch", "-p0", "-i", join(tmp, "step.diff")], at); continue }
  if (lang === "blood") { at = join(tmp, "hello"); mkdirSync(at, { recursive: true }); writeFileSync(join(at, name), here(text)); continue }
  for (const line of text.trim().split("\n")) {
    commands++
    if (line.startsWith("cd ../")) at = join(tmp, line.slice(6))
    else if (line.startsWith("examples/tasks/marrow new ../")) { run(["sh", "-c", `${line.replace("../", tmp + "/")} --kit ${url} --rev ${rev}`], root); same("a new app claims no address of the example's", /marrowkit-tasks|"Tasks"/.test(read(join(tmp, "notes/ship.blood")) + read(join(tmp, "notes/main.blood"))), false) }
    else if (line === "./marrow dev") holds("the app starts", run(["./marrow", "dev", "--where"], at, env).includes("fonts=true"))
    else {
      const said = run(["sh", "-c", line], at, env)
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
  mkdirSync(alone)
  writeFileSync(join(alone, "main.blood"), `namespace alone\n\npub fn main() -> u8 { 0 }\n`)
  writeFileSync(join(alone, "package.blood"), `Package {\n    name: "alone"\n    entry: "alone.main"\n    toolchain: "${pin}"\n    deps: [\n${here(dep(name))}\n    ]\n}\n`)
  run(["blood", "pkg", "lock"], alone, env)
  run(["blood", "check"], alone, env)
  holds(name + " is taken alone by the lines on its page", true)
}
same("Launch Services keeps nothing of them", forget(), [])
done("the install page")
