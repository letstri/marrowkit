import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { isDeepStrictEqual } from "node:util"
import { archive } from "../release/archive.ts"

// What both proofs stand on: a folder of their own, the stand-in app in it, and commands that say what they did.

export const root = fileURLToPath(new URL("..", import.meta.url))
export const tmp = realpathSync(mkdtempSync(join(tmpdir(), "marrow-proof-")))

// Nothing here is signed by who sits at this Mac: a build that is told no one is ad hoc, and asks no keychain.
for (const name of Object.keys(process.env)) if (name.startsWith("APPLE_")) delete process.env[name]
process.env.APPLE_SIGNING_IDENTITY = "-"

/** Has Launch Services forget the applications made here: macOS notes some of them by itself. Gives what it still keeps. */
export function forget(): string[] {
  if (process.platform !== "darwin") return []
  const register = "/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister"
  const kept = () => [...new Set([...run([register, "-dump"]).matchAll(/^path: +(.*) \(0x[0-9a-f]+\)$/gm)].map((m) => m[1]).filter((p) => p.startsWith(tmp + "/")))]
  const found = kept()
  for (const app of found) ran([register, "-u", app])
  return found.length ? kept() : found
}

/** Run when the proof ends, however it ends, the last first. */
const undo: (() => void)[] = [() => rmSync(tmp, { recursive: true, force: true }), forget]
export const after = (f: () => void) => { undo.push(f) }
let ended = false
const end = () => { if (ended) return; ended = true; for (const f of undo.reverse()) try { f() } catch (e) { console.error("proof: not undone:", (e as Error).message) } }
process.on("exit", end)
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(s, () => process.exit(1))

export type Ran = { code: number; out: string }
/** Runs a command to its end and gives its exit code with all it said. */
export function ran(words: string[], cwd = tmp, env: Record<string, string> = {}): Ran {
  const r = spawnSync(words[0], words.slice(1), { cwd, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 1 << 28 })
  if (r.error) throw r.error
  return { code: r.status ?? 128, out: r.stdout + r.stderr }
}
/** A command that has to go well: what it said. */
export function run(words: string[], cwd = tmp, env: Record<string, string> = {}): string {
  const r = ran(words, cwd, env)
  if (r.code !== 0) throw new Error(words.join(" ") + "\n" + r.out)
  return r.out
}

let held = 0
export function holds(what: string, ok: boolean, said: unknown = "") {
  if (!ok) { console.error("proof: does not hold: " + what + "\n" + String(said)); process.exit(1) }
  held++
}
export const same = (what: string, got: unknown, want: unknown) => holds(what, isDeepStrictEqual(got, want), "got  " + JSON.stringify(got) + "\nwant " + JSON.stringify(want))
export const done = (what: string) => console.log("proof: " + what + ": " + held + " facts hold")

/** Marrow in a folder: here, or with MARROW_PROOF_LINUX in a container whose way in that script is (proof/elsewhere.sh), where it
 *  makes the same app for macOS on Linux. Signed with a certificate and its key in the file p12, or ad hoc. */
export const elsewhere = process.env.MARROW_PROOF_LINUX ?? ""
export function released(words: string[], cwd: string, p12 = ""): Ran {
  if (sealer && words[0] === "build" && !words.includes("--app")) return sealedRelease(words.slice(1), cwd, p12)
  if (!elsewhere) return ran(["./marrow", ...words], cwd)
  return ran(["sh", elsewhere, tmp, cwd, "./marrow", ...words, "--for", "macos"], cwd, p12 ? { APPLE_CERTIFICATE: p12, APPLE_CERTIFICATE_PASSWORD: read(p12 + ".password").trim() } : {})
}

/** marrow-seal in a container with nothing of the project, whose way in MARROW_PROOF_SEAL is (proof/seal.sh). */
export const sealer = process.env.MARROW_PROOF_SEAL ?? ""
export const seal = (...words: string[]) => ran(["sh", sealer, tmp, "marrow-seal", ...words])

/** Packs the app in cwd, and unpacks what came of it into the folder to, as whoever signs it does. */
export function packed(words: string[], cwd: string, to: string): Ran {
  const r = ran(["./marrow", "pack", "--json", ...words], cwd)
  if (r.code !== 0) return r
  rmSync(to, { recursive: true, force: true })
  cpSync(JSON.parse(r.out.trim().split("\n").at(-1)!).folder, to, { recursive: true })
  if (existsSync(join(to, "app.tar"))) run(["tar", "-xf", "app.tar"], to)
  return r
}

/** release, but packed here and signed there; dist holds the same things in the end. */
function sealedRelease(words: string[], cwd: string, p12: string): Ran {
  const dist = words[words.indexOf("--dist") + 1]
  const flags = words.filter((w, i) => !["--no-timestamp", "--rollout"].includes(w) && words[i - 1] !== "--rollout" && !["--identity", "--keychain"].includes(w) && !["--identity", "--keychain"].includes(words[i - 1]))
  const to = join(tmp, "to-seal")
  let r = packed(flags, cwd, to)
  for (const verb of ["sign", "zip", "image", "feeds"]) {
    if (r.code !== 0) return r
    r = seal(verb, "--in", to, ...(verb === "zip" ? [] : ["--identity", p12, "--password-file", p12 + ".password", "--no-timestamp"]))
  }
  for (const f of readdirSync(join(to, "out"))) cpSync(join(to, "out", f), join(dist, f))
  const app = readdirSync(to).find((f) => f.endsWith(".app"))!
  rmSync(join(dist, app), { recursive: true, force: true })
  run(["cp", "-R", join(to, app), join(dist, app)])
  return r
}

/** The packages the stand-in needs and the stand-in, in a workspace of their own; gives the stand-in's folder. */
export function stand(): string {
  const packages = ["native", "marrow", "updater"].filter((p) => read(join(root, "workspace.blood")).includes(JSON.stringify(p)))
  for (const p of packages) cpSync(join(root, p), join(tmp, "tree", p), { recursive: true, filter: (f) => !f.endsWith("_tests.blood") })
  const app = join(tmp, "tree/stand")
  cpSync(join(root, "proof/stand"), app, { recursive: true })
  // What ./marrow runs in a workspace that has marrow as a folder: the repository's own, with a few words of this proof's.
  cpSync(join(root, "boot/package.blood"), join(tmp, "tree/boot/package.blood"))
  cpSync(join(root, "proof/boot/boot.blood"), join(tmp, "tree/boot/boot.blood"))
  const pin = /toolchain: "[^"]+"/.exec(read(join(root, "workspace.blood")))![0]
  writeFileSync(join(tmp, "tree/workspace.blood"), "Workspace {\n    members: " + JSON.stringify([...packages, "boot", "stand"]) + "\n    " + pin + "\n}\n")
  // What is made here, not kept twice in the repository: the icon, the picture behind the disk image's window and a program to carry.
  cpSync(join(root, "examples/tasks/icon.png"), join(app, "icon.png"))
  run(["sips", "-z", "800", "1200", "icon.png", "--out", "ground.png"], app)
  writeFileSync(join(app, "true.c"), "int main(void) { return 0; }\n")
  run(["clang", "-mmacosx-version-min=15.0", "-arch", "arm64", "-o", "true", "true.c"], app)
  run(["blood", "pkg", "lock"], join(tmp, "tree"))
  run(["blood", "run", "boot.main", "--", "new", "."], app)
  return app
}
export const read = (f: string) => readFileSync(f, "utf8")
export { archive, join, mkdirSync, writeFileSync, rmSync }

/** The part of the installed marrow that is Blood: what it runs where there is no project (marrow/outside.blood), of the packages at
 *  url and rev, with the kit's archive of this tree served by its own name. Gives the way to call it from a folder. */
export function installed(url: string, rev: string): { env: Record<string, string>; marrow: (from: string, ...words: string[]) => Ran } {
  const { bytes, sum } = archive()
  mkdirSync(join(tmp, "served"), { recursive: true })
  writeFileSync(join(tmp, "served", sum + ".tar"), bytes)
  const env = { BLOOD_PKG_ALLOW_LOCAL: "1", MARROW_KIT: "file://" + join(tmp, "served"), XDG_CACHE_HOME: join(tmp, "cache") }
  const boot = join(tmp, "boot"), caps = "caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio]"
  mkdirSync(boot)
  writeFileSync(join(boot, "package.blood"), `Package {
    name: "boot"
    version: "0.1.0"
    entry: "boot.main"
    ${/toolchain: "[^"]+"/.exec(read(join(root, "workspace.blood")))![0]}
    deps: [Dep { name: "marrow", source: .Git { url: "${url}", rev: "${rev}", path: "marrow" }, ${caps} }]
    grants: [Grant { via: ["marrow", "updater"], source: .Git { url: "${url}", path: "updater" }, ${caps} }]
}
`)
  writeFileSync(join(boot, "main.blood"), "namespace boot\n\npub fn main() -> u8 { provide { std.sys.Host } { marrow.outside() } }\n")
  run(["blood", "pkg", "lock"], boot, env)
  return { env, marrow: (from, ...words) => ran(["blood", "run", "--", ...words], boot, { ...env, MARROW_FROM: from }) }
}

/** A command at a terminal, with what a person types there: a line for each question, or the keys pressed in the list of templates, once its last row is there. */
export const typed = (cwd: string, words: string[], more: Record<string, string>, ...lines: string[]) =>
  ran(["python3", "-c", `
import os, pty, sys, select
pid, fd = pty.fork()
if pid == 0: os.execvp(sys.argv[2], sys.argv[2:])
left, seen = sys.argv[1].split("|"), b""
while True:
    try: got = os.read(fd, 65536)
    except OSError: break
    if not got: break
    sys.stdout.buffer.write(got); seen += got
    # A question ends with a colon and a space, and no line.
    # A list of keys begins with one that is no letter, and waits for the last row.
    keys = bool(left) and left[0][:1] in ("\\x1b", "\\x03")
    if left and (b"menu-bar" in seen if keys else seen.endswith(b": ")): os.write(fd, (left.pop(0) + "\\n").encode()); seen = b""
sys.exit(os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1]))
`, lines.join("|"), ...words], cwd, { CI: "", TERM: "xterm", ...more })
