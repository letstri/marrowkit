import { execFile } from "node:child_process"
import { dirname, resolve } from "node:path"
import type { Plugin } from "vite"

type Options = {
  core: string
  screens: string[]
  contract: string
  routes: string
  /** What runs marrow, and its first arguments; without it, the `marrow` on the PATH. */
  marrow?: string[]
}

/** Runs `marrow web` before a build and as the dev server starts, and again when a source is saved.
    What it refuses stops a build; in dev it is shown over the last page that was right. */
export function marrow({ core, screens, contract, routes, marrow: [program, ...first] = ["marrow"] }: Options): Plugin {
  const [from, ...views] = [core, ...screens].map((f) => resolve(f))
  const [kit, app] = [contract, routes].map((f) => resolve(f))
  const args = [...first, "web", from, ...views, "--contract", kit, "--routes", app, "--out", resolve("src")]
  // The core and the screens may be split over files beside them; wasm.blood there is marrow's own.
  const folders = [from, ...views].map((f) => dirname(f))
  const source = (f: string) => f === kit || f === app || (f.endsWith(".blood") && !f.endsWith("wasm.blood") && folders.includes(dirname(f)))
  /** Runs it; what it refused, or nothing. */
  const run = () => new Promise<string>((done) => {
    // Blood's version is the one the core's own workspace asks for.
    execFile(program, args, { cwd: folders[0] }, (failed, _, wrong) => done(failed ? wrong.trim() || `marrow does not run: ${failed.message}` : ""))
  })
  let built: Promise<string> | undefined
  return {
    name: "marrow",
    async buildStart() {
      if (this.environment.mode !== "build") return
      const wrong = await (built ??= run())
      if (wrong) this.error(wrong)
    },
    async configureServer(server) {
      let wrong = await run()
      const show = () => {
        if (!wrong) return
        const [, file, line] = /^(.+?):(\d+): /m.exec(wrong) ?? []
        server.ws.send({ type: "error", err: { plugin: "marrow", message: wrong, stack: "", loc: file ? { file, line: Number(line), column: 1 } : undefined } })
      }
      let running = false
      let again = false
      const changed = async (file: string) => {
        if (!source(file)) return
        again = true
        if (running) return
        running = true
        const was = wrong
        while (again) { again = false; wrong = await run() }
        running = false
        // Vite reloads what marrow wrote; it wrote nothing when a fault was only taken back.
        if (wrong) show()
        else if (was) server.ws.send({ type: "full-reload" })
      }
      server.watcher.add([...folders, kit, app]).on("change", changed).on("add", changed).on("unlink", changed)
      server.ws.on("connection", show)
      show()
    },
  }
}
