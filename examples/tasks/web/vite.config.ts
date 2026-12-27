import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  resolve: {
    // The kit is used where it is in this repository; an app has its files under src/.
    alias: {
      "@/components/ui": at("../../../web/registry/ui"),
      "@/marrow/react": at("../../../web/registry/marrow/react.ts"),
      "@": at("./src"),
    },
  },
  plugins: [
    tailwindcss(),
    // The route tree is written among the build folders, so a build changes no file Git knows.
    tanstackStart({
      router: { generatedRouteTree: "../.tanstack/routeTree.gen.ts" },
      prerender: { enabled: true, crawlLinks: true, filter: ({ path }) => !path.includes("?") },
    }),
    viteReact(),
  ],
})
