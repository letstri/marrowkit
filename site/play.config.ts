import { fileURLToPath } from "node:url"
import { mergeConfig } from "vite"
import example from "../examples/tasks/web/vite.config.ts"

/** The tasks example as it is, under the address the home page shows it at. Run in the example's folder. */
export const PLAY = "/play/tasks/"
export default mergeConfig(example, {
  base: PLAY,
  build: { outDir: fileURLToPath(new URL(".gen/play", import.meta.url)), emptyOutDir: true },
})
