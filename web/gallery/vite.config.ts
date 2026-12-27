import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// Built twice from the same sources: with Tailwind, and with MK_LOOK=plain on the plain stylesheet
// with no Tailwind in the build.
const plain = process.env.MK_LOOK === "plain"

export default defineConfig({
  resolve: {
    alias: {
      "@/look.css": at(plain ? "./src/plain.css" : "./src/tailwind.css"),
      "@/lib/utils": at(plain ? "../registry/lib/utils.ts" : "./src/lib/utils.ts"),
      "@/components/ui": at("../registry/ui"),
      "@/marrow": at("../registry/marrow"),
    },
  },
  build: { outDir: plain ? "dist/plain" : "dist/tailwind" },
  plugins: [
    plain ? [] : tailwindcss(),
    // The route tree is written among the build folders, so a build changes no file Git knows.
    tanstackStart({
      router: { generatedRouteTree: "../.tanstack/routeTree.gen.ts" },
      pages: [{ path: "/list" }],
      prerender: { enabled: true, crawlLinks: true, filter: ({ path }) => !path.includes("?") },
    }),
    viteReact(),
  ],
})
