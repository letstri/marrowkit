import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    // The route tree is written among the build folders, so a build changes no file Git knows.
    tanstackStart({ router: { generatedRouteTree: "../.tanstack/routeTree.gen.ts" }, prerender: { enabled: true, crawlLinks: true } }),
    viteReact(),
  ],
})
