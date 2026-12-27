import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { marrow } from "../../../web/registry/marrow/vite.ts"

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  resolve: {
    // The kit is used where it is in this repository; an app has its files under src/.
    alias: {
      "@/components/ui": at("../../../web/registry/ui"),
      "@/marrow/react": at("../../../web/registry/marrow/react.ts"),
      "@/marrow/start": at("../../../web/registry/marrow/start.tsx"),
      "@": at("./src"),
    },
  },
  plugins: [
    marrow({
      core: "../core/core.blood",
      screens: ["../app/screens.blood"],
      contract: "../../../web/contract.marrow",
      routes: "routes.marrow",
      // The compiler is in this repository; an app outside it leaves this out, or says where its own is.
      marrow: ["blood", "run", at("../../../compiler"), "--"],
    }),
    tailwindcss(),
    // The route tree is written among the build folders, so a build changes no file Git knows.
    tanstackStart({
      router: { generatedRouteTree: "../.tanstack/routeTree.gen.ts" },
      prerender: { enabled: true, crawlLinks: true, filter: ({ path }) => !path.includes("?") },
    }),
    viteReact(),
  ],
})
