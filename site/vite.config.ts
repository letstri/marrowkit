import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { make } from "./gen/index.ts"

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig(async () => {
  const pages = await make()
  return {
    publicDir: at(".gen/public"),
    resolve: {
      alias: {
        "@/lib/utils": at("../web/gallery/src/lib/utils.ts"),
        "@/components/ui": at("../web/registry/ui"),
        "@/marrow/react": at("../web/registry/marrow/react.ts"),
        "@example/screens": at("../examples/tasks/web/src/screens/screens.tsx"),
      },
    },
    server: { fs: { allow: [at("..")] } },
    build: { chunkSizeWarningLimit: 700 },
    plugins: [
      again(),
      tailwindcss(),
      tanstackStart({
        router: { generatedRouteTree: "../.tanstack/routeTree.gen.ts" },
        pages: [...pages, "/404"].map((path) => ({ path })),
        // A page is one file, /components/button.html, so its address has no slash at its end.
        prerender: { enabled: true, crawlLinks: false, autoSubfolderIndex: false, failOnError: true },
      }),
      viteReact(),
    ],
  }
})

/** In dev, what the pages are made from is watched, and made again when it is saved. */
function again(): Plugin {
  return {
    name: "marrowkit-site",
    apply: "serve",
    configureServer(server) {
      const from = ["site/pages", "site/desk", "site/keys", "site/samples", "desktop", "compiler", "docs", "web/registry", "web/contract.marrow", "examples/tasks", "registry.json", "CHANGELOG.md"].map((p) => at("../" + p))
      server.watcher.add(from)
      let busy = Promise.resolve()
      server.watcher.on("change", (f) => {
        if (!from.some((p) => f.startsWith(p)) || /\/(dist|node_modules|\.\w+)\//.test(f)) return
        busy = busy.then(() => make()).then(() => server.ws.send({ type: "full-reload" }), (wrong: Error) => server.config.logger.error(wrong.message))
      })
      // A folder of the public files answers with its page, as a host of static files does.
      server.middlewares.use((q, _, next) => { if (/^\/play\/tasks\/?(open|done)?\/?$/.test(q.url ?? "")) q.url = q.url!.replace(/\/?$/, "/index.html"); next() })
    },
  }
}
