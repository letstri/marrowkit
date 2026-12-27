import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))
const repo = process.env.MK_REPO!

export default defineConfig({
  resolve: {
    alias: {
      "@/lib/utils": repo + "/web/gallery/src/lib/utils.ts",
      "@/components/ui": repo + "/web/registry/ui",
      "@/marrow": at("./src/marrow"),
      "@": at("./src"),
    },
  },
  server: { fs: { allow: [repo, at(".")] } },
  plugins: [
    tailwindcss(),
    tanstackStart({
      router: { generatedRouteTree: "../.tanstack/routeTree.gen.ts" },
      pages: [{ path: "/play/tasks" }, { path: "/components/button" }],
      prerender: { enabled: true, crawlLinks: true, filter: ({ path }) => !path.includes("?") },
    }),
    viteReact(),
  ],
})
