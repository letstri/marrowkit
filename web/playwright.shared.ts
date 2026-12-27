import { existsSync } from "node:fs"
import { createServer } from "node:net"
import { chromium, firefox, webkit, type PlaywrightTestConfig } from "@playwright/test"

/** One built site to test: `vite preview` serves it, or a server of its own that takes a port, on a port
    no one else has, and the environment variable `address` tells the tests where. */
type Site = { address: string; cwd?: string; env?: Record<string, string>; serve?: string }

/** The browser tests of some built sites; a relative address in a test is the first one's. */
export async function browserTests(...sites: Site[]): Promise<PlaywrightTestConfig> {
  // The workers read this file too, and find the addresses the first reading set.
  for (const s of sites) process.env[s.address] ??= `http://127.0.0.1:${await freePort()}`
  const url = (s: Site) => process.env[s.address]!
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
    use: { baseURL: url(sites[0]) },
    projects: here.map(([name]) => ({ name, use: { browserName: name as "chromium" | "webkit" | "firefox" } })),
    // Vite refuses a second preview of one project unless told; each here has a port of its own.
    webServer: sites.map((s) => ({
      command: s.serve ? `${s.serve} ${new URL(url(s)).port}` : `vite preview --host 127.0.0.1 --port ${new URL(url(s)).port} --strictPort --bypass-lock`,
      url: url(s), cwd: s.cwd ?? ".", env: s.env ?? {}, timeout: 20_000, reuseExistingServer: false,
    })),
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
