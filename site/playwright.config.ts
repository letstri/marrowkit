import { existsSync } from "node:fs"
import { createServer } from "node:net"
import { chromium, defineConfig, firefox, webkit } from "@playwright/test"

// The built site on the server it has in production, on a port no one else has. The workers read this
// file too, and find the address the first reading set.
const port = (process.env.MK_PORT ??= String(await free()))
const every = Object.entries({ chromium, webkit, firefox })
// A browser that is not on this machine is left out and named; MK_BROWSERS=all asks for every one.
const here = every.filter(([, b]) => process.env.MK_BROWSERS === "all" || existsSync(b.executablePath()))
if (!process.env.TEST_WORKER_INDEX) for (const e of every) if (!here.includes(e)) console.log(`skip: ${e[0]}, which is not installed (pnpm exec playwright install ${e[0]}, in site/)`)
if (here.length === 0) throw new Error("no browser is installed: pnpm exec playwright install, in site/")

export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: here.map(([name]) => ({ name, use: { browserName: name as "chromium" | "webkit" | "firefox" } })),
  webServer: { command: "node host.ts", env: { PORT: port, HOST: "127.0.0.1", NODE_ENV: "production" }, url: `http://127.0.0.1:${port}/health`, timeout: 20_000, reuseExistingServer: false },
})

function free(): Promise<number> {
  return new Promise((done, failed) => {
    const s = createServer().once("error", failed)
    s.listen(0, "127.0.0.1", () => { const a = s.address(); s.close(() => (a && typeof a === "object" ? done(a.port) : failed(new Error("no port")))) })
  })
}
