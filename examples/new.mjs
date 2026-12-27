// An app of your own from the tasks example: node marrowkit/examples/new.mjs <folder>
// It copies the core, the desktop app and the site out of this repository into a new folder and gives
// each the addresses it has there: the packages from Git, the kit's components as files, exact npm
// versions. It fetches nothing by itself, but for the Blood version the compiler is pinned to.
import { execFileSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { basename, dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const to = process.argv[2] && resolve(process.argv[2])
if (!to || existsSync(to)) { console.error(to ? `${to} is there already: name a new folder` : "say where: node new.mjs <folder>"); process.exit(1) }
const read = (path) => readFileSync(join(root, path), "utf8")
const put = (path, text) => { mkdirSync(dirname(join(to, path)), { recursive: true }); writeFileSync(join(to, path), text) }
/** A file with some of its text exchanged; every piece must be there, so that none is left behind unseen. */
const changed = (path, ...pairs) => pairs.reduce((text, [from, by]) => {
  if (!(from instanceof RegExp ? from.test(text) : text.includes(from))) throw new Error(`${path} has no ${from}`)
  return text.replaceAll(from, () => by)
}, read(path))
const copy = (from, into, left = /^$/) => cpSync(join(root, from), join(to, into), { recursive: true, filter: (f) => !/^(node_modules|dist|test-results|\..+)$/.test(basename(f)) && !left.test(basename(f)) })

// The core and the desktop app: a workspace of two, whose other packages come from Git.
const { repository, config } = JSON.parse(read("package.json"))
const fetched = (path) => read(path).replace(/Dep \{ name: "(rx|route|flow|edit|prim|probe)" \}/g, (_, name) => `Dep { name: "${name}", source: .Git { url: "${repository}.git", ${config.ref}, path: "desktop/${name}" }${name === "flow" ? ", caps: [.Fs, .Process]" : ""} }`)
copy("examples/tasks/core", "core")
copy("examples/tasks/app", "app")
copy("desktop/fonts", "fonts")
put("core/package.blood", fetched("examples/tasks/core/package.blood"))
put("app/package.blood", fetched("examples/tasks/app/package.blood"))
put("app/main.blood", changed("examples/tasks/app/main.blood", ["desktop/fonts", "fonts"], ["Run it from the repository's root: `blood run tasks_app.main`", "Run it from the folder that holds app/: `blood run app`"], [" An app of its own has them beside it.", ""]))
put("workspace.blood", `Workspace {\n    members: ["core", "app"]\n    ${/toolchain: "[^"]+"/.exec(read("workspace.blood"))[0]}\n}\n`)
put(".gitignore", ".blood/\n.tasks/\nnode_modules/\ndist/\n.tanstack/\n/marrow\n/tasks_app\n")

// The site: its components are files of its own, as shadcn's command would have put them there.
copy("examples/tasks/web", "web", /^(tests|playwright\.config\.ts)$/)
copy("web/registry/ui", "web/src/components/ui")
copy("web/registry/marrow", "web/src/marrow")
for (const f of ["tokens", "marks", "marrowkit"]) copy(`web/registry/styles/${f}.css`, `web/src/styles/${f}.css`)
copy("web/contract.marrow", "web/contract.marrow")
const pinned = Object.fromEntries([...read("pnpm-workspace.yaml").matchAll(/^  '?([@\w/-]+)'?: (\S+)$/gm)].map((m) => [m[1], m[2]]))
const manifest = JSON.parse(read("examples/tasks/web/package.json"))
for (const kind of ["dependencies", "devDependencies"]) {
  delete manifest[kind]["@playwright/test"]
  for (const name of Object.keys(manifest[kind])) if (!(manifest[kind][name] = pinned[name])) throw new Error(`pnpm-workspace.yaml has no version of ${name}`)
}
delete manifest.scripts.test
put("web/package.json", JSON.stringify({ ...manifest, name: "tasks-web" }, null, 2) + "\n")
put("web/tsconfig.json", JSON.stringify({ ...JSON.parse(read("examples/tasks/web/tsconfig.json")), include: ["src", "*.ts"], compilerOptions: { ...JSON.parse(read("examples/tasks/web/tsconfig.json")).compilerOptions, paths: { "@/*": ["./src/*"] } } }, null, 2) + "\n")
put("web/src/app.css", changed("examples/tasks/web/src/app.css", ["../../../../web/registry/styles/", "./styles/"], [/^@source .*\n/gm, ""]))
put("web/vite.config.ts", changed("examples/tasks/web/vite.config.ts",
  ["../../../web/registry/marrow/vite.ts", "./src/marrow/vite.ts"],
  [/    \/\/ The kit is used where[\s\S]*?\n    \},\n/g, '    alias: { "@": at("./src") },\n'],
  ["../../../web/contract.marrow", "contract.marrow"],
  [/      \/\/ The compiler is in this repository.*\n.*\n/g, '      marrow: [at("../marrow")],\n']))

// marrow, the compiler, built into the folder: the site's Vite plugin runs it from there.
execFileSync("blood", ["build", "compiler", "-o", join(to, "marrow")], { cwd: root, stdio: ["ignore", "ignore", "inherit"] })
console.log(`${to}: the desktop app in app/, the site in web/, the core they share in core/`)
