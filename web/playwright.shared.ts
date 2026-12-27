import { existsSync } from "node:fs"
import { createServer } from "node:net"
import { chromium, firefox, webkit, type PlaywrightTestConfig } from "@playwright/test"

/** The browser tests of one built site: `preview`, run in `cwd`, serves it on a port no one else has. */
export async function browserTests(preview: string, cwd = "."): Promise<PlaywrightTestConfig> {
  // The workers read this file too, and find the port the first reading took.
  const port = (process.env.MK_PORT ??= String(await freePort()))
  const baseURL = `http://127.0.0.1:${port}`
  const every = Object.entries({ chromium, webkit, firefox })
  // A browser that is not on this machine is left out and named; MK_BROWSERS=all asks for every one.
  const here = every.filter(([, b]) => process.env.MK_BROWSERS === "all" || existsSync(b.executablePath()))
  if (!process.env.TEST_WORKER_INDEX) for (const e of every) if (!here.includes(e)) console.log(`skip: ${e[0]}, which is not installed (pnpm --filter @marrowkit/web exec playwright install ${e[0]})`)
  if (here.length === 0) throw new Error("no browser is installed: pnpm --filter @marrowkit/web exec playwright install")
  return {
    testDir: "./tests",
    outputDir: "./test-results",
    fullyParallel: true,
    reporter: "list",
    use: { baseURL },
    projects: here.map(([name]) => ({ name, use: { browserName: name as "chromium" | "webkit" | "firefox" } })),
    webServer: { command: `${preview} --host 127.0.0.1 --port ${port} --strictPort`, url: baseURL, cwd, timeout: 20_000, reuseExistingServer: false },
  }
}

function freePort(): Promise<number> {
  return new Promise((done, failed) => {
    const s = createServer().once("error", failed)
    s.listen(0, "127.0.0.1", () => {
      const a = s.address()
      s.close(() => (a && typeof a === "object" ? done(a.port) : failed(new Error("no port"))))
    })
  })
}
