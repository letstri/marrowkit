import { fileURLToPath } from "node:url"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import tailwind from "@tailwindcss/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { base } from "./gen/files.ts"
import { make } from "./gen/index.ts"

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig(() => ({
  base: base + "/",
  publicDir: at(".gen/public"),
  build: { chunkSizeWarningLimit: 700 },
  // The pages are asked of a preview server in this same process, which answers nothing while it renders. By a name
  // of two addresses Node drops the first after half a second, and no one listens at the other: so, by an address.
  preview: { host: "127.0.0.1" },
  plugins: [
    again(),
    tanstackStart({
      router: { generatedRouteTree: "../.tanstack/routeTree.gen.ts" },
      pages: [...make(), "/404"].map((path) => ({ path })),
      // A page is one file, /components/button.html, so its address has no slash at its end.
      prerender: { enabled: true, crawlLinks: false, autoSubfolderIndex: false, failOnError: true },
    }),
    viteReact(),
    tailwind(),
  ],
  resolve: { alias: { "~": at(".") } },
}))

/** In dev, what the pages are made from is watched, and made again when it is saved. */
function again(): Plugin {
  return {
    name: "marrowkit-site",
    apply: "serve",
    configureServer(server) {
      const from = ["site/pages", "site/gen/nav.ts", "site/keys.json", "site/drawn.json.gz", "all", "async", "edit", "flow", "form", "keys", "kit", "marrow/map.blood", "prim", "probe", "route", "snap", "examples", "README.md"].map((p) => at("../" + p))
      server.watcher.add(from)
      server.watcher.on("change", (f) => {
        if (!from.some((p) => f.startsWith(p)) || /\/\.\w+\//.test(f)) return
        try { make(); server.ws.send({ type: "full-reload" }) } catch (wrong) { server.config.logger.error((wrong as Error).message) }
      })
    },
  }
}
