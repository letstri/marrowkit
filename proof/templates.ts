import { existsSync, readdirSync } from "node:fs"
import { templates } from "../release/templates.ts"
import { done, holds, installed, join, read, run, same, tmp, typed } from "./lib.ts"

// Every template of marrow new becomes an app that checks, passes its test and builds, and a person at a terminal chooses one
// of them with the arrows. Each is built and none is opened, so it needs no display.
//   node proof/templates.ts <address of a Git repository of this tree> <its commit>

const [url, rev] = process.argv.slice(2)
if (!url || !rev) throw new Error("proof/templates.ts needs a repository's address and a commit")
const { env, marrow } = installed(url, rev)

for (const { name, title } of templates) {
  const app = join(tmp, "a-" + name), told = join(tmp, "told-" + name)
  env.MARROW_TOLD = told
  const made = marrow(tmp, "new", "a-" + name, "--template", name, "--name", title, "--id", "com.example.a-" + name)
  delete env.MARROW_TOLD
  holds(`${name} is made`, made.code === 0, made.out)
  holds(`${name} is told of by its name`, read(told).includes(`{"made":"${name}"}`), read(told))
  same(`${name} is one file of its own, a test, and what ships it`, readdirSync(app).filter((f) => f.endsWith(".blood")).sort(), ["main.blood", "main_tests.blood", "package.blood", "ship.blood"])
  const own = ["main.blood", "ship.blood", "package.blood", "main_tests.blood"].map((f) => read(join(app, f))).join("\n")
  holds(`${name} has no place left unfilled`, !own.includes("@@") && !own.includes("com.example.app") && !own.includes("My app"), own)
  run(["blood", "check"], app, env)
  const tested = run(["blood", "test"], app, env)
  holds(`${name} passes its test`, /passed=[1-9]/.test(tested) && tested.includes("failed=0"), tested)
  run(["blood", "build", "-o", join(tmp, name + ".out")], app, env)
}

// The question, which only a person is asked.
const first = (name: string) => read(join(tmp, name, "main.blood")).split("\n")[2]
const head = (name: string) => `// ${templates.find((t) => t.name === name)!.title}: `
const boot = join(tmp, "boot"), there = { ...env, MARROW_FROM: tmp }
const words = (...more: string[]) => ["blood", "run", "--", "new", ...more, "--id", "com.example.asked", "--name", "Asked"]
const [down, up] = ["\x1b[B", "\x1b[A"]
const chosen = typed(boot, words("by-arrows"), there, down + down + down + up)
holds("the arrows and Enter choose a template", chosen.code === 0 && first("by-arrows").startsWith(head(templates[2].name)), chosen.out)
holds("the terminal is given back as it was", chosen.out.includes("\x1b[?25h") && !typed(tmp, ["stty", "-a"], there).out.includes("-icanon"), chosen.out)
const gone = typed(boot, words("by-nobody"), there, "\x03")
holds("Control-C leaves, and nothing is made", gone.code === 2 && gone.out.includes("nothing was chosen") && !existsSync(join(tmp, "by-nobody")), gone.out)
const dumb = typed(boot, words("by-name"), { ...there, TERM: "dumb" }, "settings")
holds("a terminal that is no more than a printer is asked for the name", dumb.code === 0 && first("by-name").startsWith(head("settings")), dumb.out)
const quiet = marrow(tmp, "new", "by-default")
holds("with nobody to ask it is the first", quiet.code === 0 && first("by-default").startsWith(head(templates[0].name)), quiet.out)
const none = marrow(tmp, "new", "by-mistake", "--template", "game")
holds("a name that is no template's gets the list", none.code === 2 && none.out.includes(templates.map((t) => t.name).join(", ")) && !existsSync(join(tmp, "by-mistake")), none.out)
same("--bare is no template", marrow(tmp, "new", "by-both", "--bare", "--template", "chat").code, 2)
done("the templates")
