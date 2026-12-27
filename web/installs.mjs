// The two install paths of docs/WEB.md, as a person would take them: an app with Tailwind (shadcn
// init, then add) and one without (components.json by hand, then add), each in a temporary folder,
// from this repository's registry built and served on this machine. The commands are those the site prints
// (site/samples/start-web.sh), word for word and with no terminal to answer a question. It downloads packages from npm
// and shadcn's preset with pnpm, so the gate runs it only when asked: sh check.sh installs
import { execFileSync, spawn } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { basename, join } from "node:path"

// Vite's preview sets NODE_ENV in this process, and npm would then leave the dev dependencies out.
const env = { ...process.env, npm_config_ignore_scripts: "true" }
const web = import.meta.dirname
const root = join(web, "..")
const tmp = mkdtempSync(join(tmpdir(), "mk-installs-"))
const shadcn = join(root, "node_modules", ".bin", "shadcn")
const version = (name) => JSON.parse(readFileSync(join(web, "node_modules", name, "package.json"), "utf8")).version
const pinned = (...names) => Object.fromEntries(names.map((n) => [n, version(n)]))

/** Runs a command and rejects with what it printed; the registry is served from this process meanwhile. */
const run = (cwd, command, ...args) =>
  new Promise((done, failed) => {
    let said = ""
    const p = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"], env })
    p.stdout.on("data", (d) => (said += d))
    p.stderr.on("data", (d) => (said += d))
    p.on("error", failed)
    p.on("close", (code) => (code === 0 ? done() : failed(new Error(`${basename(command)} ${args.join(" ")} exited ${code}\n${said}`))))
  })

const server = createServer((q, s) => {
  const f = join(tmp, "r", basename(q.url ?? ""))
  if (!existsSync(f)) return void s.writeHead(404).end()
  s.writeHead(200, { "content-type": "application/json" }).end(readFileSync(f))
})

try {
  execFileSync(shadcn, ["build", "registry.json", "-o", join(tmp, "r")], { cwd: root, stdio: ["ignore", "ignore", "inherit"] })
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  const item = (name) => `http://127.0.0.1:${server.address().port}/${name}.json`
  const sample = readFileSync(join(root, "site/samples/start-web.sh"), "utf8")
  const printed = (part) => sample.split(`# sample: ${part}\n`)[1].split("\n# end")[0].split("\n").map((l) => l.replace(/^npx shadcn@latest /, "").replace(/<registry>\/([\w-]+)/g, (_, name) => item(name)).split(" "))
  // Every component is installed. One that stands on another names it by its address on GitHub, which
  // here is this server's.
  const kit = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")).items.filter((i) => i.type === "registry:ui").map((i) => i.name)
  for (const name of kit) {
    const f = join(tmp, "r", `${name}.json`)
    const built = JSON.parse(readFileSync(f, "utf8"))
    built.registryDependencies = built.registryDependencies?.map((d) => item(d.replace("letstri/marrowkit/", "")))
    writeFileSync(f, JSON.stringify(built))
  }

  for (const tailwind of [true, false]) {
    const app = join(tmp, tailwind ? "tailwind" : "plain")
    const put = (path, text) => writeFileSync(join(app, path), typeof text === "string" ? text : JSON.stringify(text, null, 2))
    mkdirSync(join(app, "src"), { recursive: true })
    put("package.json", {
      name: "try", private: true, type: "module",
      dependencies: pinned("react", "react-dom"),
      devDependencies: pinned("@types/react", "@types/react-dom", "@vitejs/plugin-react", "typescript", "vite", ...(tailwind ? ["tailwindcss", "@tailwindcss/vite"] : [])),
    })
    put("tsconfig.json", { compilerOptions: { target: "ES2022", module: "ESNext", moduleResolution: "Bundler", jsx: "react-jsx", strict: true, skipLibCheck: true, noEmit: true, types: ["vite/client"], paths: { "@/*": ["./src/*"] } }, include: ["src"] })
    put("vite.config.ts", `import react from "@vitejs/plugin-react"\n${tailwind ? 'import tailwindcss from "@tailwindcss/vite"\n' : ""}export default { resolve: { tsconfigPaths: true }, plugins: [react()${tailwind ? ", tailwindcss()" : ""}] }\n`)
    put("index.html", '<!doctype html><html><body class="mk-page"><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n')
    put("src/index.css", tailwind ? '@import "tailwindcss";\n' : "")
    const styles = tailwind ? "" : 'import "@ui-sdk/core/layer.css"\nimport "./styles/marrowkit.plain.css"\n'
    put("src/main.tsx", `import { createRoot } from "react-dom/client"\n${styles}import "./index.css"\nimport { Button } from "@/components/ui/button"\ncreateRoot(document.getElementById("root")!).render(<Button>Save</Button>)\n`)
    // pnpm, whose folder holds only what package.json names: an import no item lists fails here. shadcn's
    // command goes on with it, by the lockfile it leaves.
    await run(app, "pnpm", "install", "--ignore-workspace")
    if (!tailwind) put("components.json", {
      $schema: "https://ui.shadcn.com/schema.json", style: "new-york", rsc: false, tsx: true,
      tailwind: { config: "", css: "src/index.css", baseColor: "neutral", cssVariables: true },
      aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" },
    })
    for (const args of printed(tailwind ? "tailwind" : "plain")) await run(app, shadcn, ...args)
    // A question nobody answers is a no, and shadcn ends well all the same: the files say whether it was done.
    if (!existsSync(join(app, "src/styles", tailwind ? "marrowkit.css" : "marrowkit.plain.css"))) throw new Error("the printed commands did not write the kit's stylesheet")
    if (tailwind && !readFileSync(join(app, "src/index.css"), "utf8").includes('@import "./styles/marrowkit.css"')) throw new Error("the printed commands did not import the kit's stylesheet")
    await run(app, shadcn, "add", ...kit.filter((n) => n !== "button").map(item))
    await run(app, join(app, "node_modules", ".bin", "tsc"))
    await run(app, join(app, "node_modules", ".bin", "vite"), "build", "--logLevel", "warn")

    const { chromium } = await import("@playwright/test")
    const preview = await (await import("vite")).preview({ root: app, configFile: false, logLevel: "silent", preview: { host: "127.0.0.1", port: 0 } })
    const browser = await chromium.launch()
    try {
      const page = await browser.newPage()
      const wrong = []
      page.on("pageerror", (e) => wrong.push(e.message))
      await page.goto(preview.resolvedUrls.local[0])
      const box = await page.getByRole("button", { name: "Save" }).boundingBox()
      if (box?.height !== 28 || wrong.length) throw new Error(`the page shows no button in the kit's look: ${JSON.stringify({ box, wrong })}`)
    } finally {
      await browser.close()
      await preview.close()
    }
    console.log(`${tailwind ? "with" : "without"} Tailwind: ${kit.length} items installed, type-checked and built; the page shows the kit's button`)
  }
} finally {
  server.close()
  rmSync(tmp, { recursive: true, force: true })
}
