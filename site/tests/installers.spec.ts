import { execFileSync, spawn } from "node:child_process"
import { copyFileSync, cpSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { createServer, type AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { expect, test } from "@playwright/test"

const root = join(import.meta.dirname, "../..")
const free = () => new Promise<number>((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address() as AddressInfo; s.close(() => done(port)) }) })

// The generator and the server on a copy of the repository, since site/ here has the scripts or has not.
test("an installer in site/ is served byte for byte as plain text, and one that is not there is a 404", async ({ request }) => {
  test.setTimeout(120_000)
  const copy = realpathSync(mkdtempSync(join(tmpdir(), "mk-installers-"))), site = join(copy, "site")
  try {
    for (const f of readdirSync(root)) if (!/^(\.|node_modules$|dist$)/.test(f)) cpSync(join(root, f), join(copy, f), { recursive: true, filter: (from) => !/\/(node_modules|dist|test-results|\.[^/]+)$/.test(from) })
    symlinkSync(join(root, "site/node_modules"), join(site, "node_modules"))
    const scripts = { "install.sh": "#!/bin/sh\necho 'a stand-in, é'\n", "install.ps1": "# a stand-in, é\r\nWrite-Output 1\r\n" }
    const ask = async (there: boolean) => {
      for (const [name, text] of Object.entries(scripts)) if (there) writeFileSync(join(site, name), text); else rmSync(join(site, name), { force: true })
      execFileSync(process.execPath, ["gen/index.ts"], { cwd: site })
      rmSync(join(site, "dist"), { recursive: true, force: true })
      cpSync(join(site, ".gen/public"), join(site, "dist/client"), { recursive: true })
      copyFileSync(join(site, "icon.svg"), join(site, "dist/client/404.html"))
      const port = await free(), at = `http://127.0.0.1:${port}`
      const host = spawn(process.execPath, ["host.ts"], { cwd: site, env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" }, stdio: "ignore" })
      try {
        await expect.poll(() => request.get(at + "/health").then((a) => a.status(), () => 0), { timeout: 20_000 }).toBe(200)
        return await Promise.all(Object.keys(scripts).map(async (name) => { const a = await request.get(`${at}/${name}`); return [a.status(), a.headers()["content-type"], a.ok() ? await a.text() : ""] }))
      } finally { host.kill() }
    }
    expect(await ask(true)).toEqual(Object.values(scripts).map((text) => [200, "text/plain; charset=utf-8", text]))
    // Taken out again, nothing of them is left behind.
    expect((await ask(false)).map(([status]) => status)).toEqual([404, 404])
  } finally { rmSync(copy, { recursive: true, force: true }) }
})

test("the schema that every app's marrow.json names is served, to any origin", async ({ request }) => {
  const a = await request.get("/marrow.schema.json"), schema = await a.json() as { $id: string; required: string[] }
  expect([a.status(), a.headers()["content-type"], a.headers()["access-control-allow-origin"]]).toEqual([200, "application/json", "*"])
  expect([schema.$id, schema.required]).toEqual(["https://marrowkit.com/marrow.schema.json", ["name", "id"]])
})

test("the built site has the installers that site/ has, and no other", async ({ request }) => {
  const have = readdirSync(join(root, "site"))
  for (const name of ["install.sh", "install.ps1"]) expect((await request.get("/" + name)).status(), name).toBe(have.includes(name) ? 200 : 404)
})
