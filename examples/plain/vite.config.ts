import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// No Tailwind, here or in package.json. An app has the components as files of its own (shadcn add);
// this one takes them from the registry beside it, but for the button, which it has rewritten.
export default defineConfig({
  resolve: {
    alias: {
      "@/components/ui/button": at("./src/components/ui/button.tsx"),
      "@/components/ui": at("../../web/registry/ui"),
      "@/lib/utils": at("../../web/registry/lib/utils.ts"),
    },
    dedupe: ["react", "react-dom"],
  },
  plugins: [react()],
})
