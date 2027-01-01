import { spawn, spawnSync } from "node:child_process"
import { createHash, randomBytes } from "node:crypto"
import { closeSync, cpSync, existsSync, linkSync, openSync, readdirSync, readFileSync, renameSync, statSync, symlinkSync, writeSync } from "node:fs"
import { createServer, type IncomingMessage, type ServerResponse } from "node:http"
import type { AddressInfo } from "node:net"
import { after, done, elsewhere, holds, join, mkdirSync, ran, read, released, rmSync, sealer, run, same, stand, tmp, writeFileSync } from "./lib.ts"

// An application that updates itself, against a host, a disk and a person that do what they may do to it. Its
// maker is a stand-in: a certificate made here, in a keychain made here, named to codesign by its path and
// never put in the search list. The app is started by its program, so Launch Services never hears of it.

const ID = "com.example.stand-in"
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const lists = run(["security", "list-keychains"])

// ---- The makers

const keychain = join(tmp, "proof.keychain-db")
let unlist = (): unknown => undefined
run(["security", "create-keychain", "-p", "proof", keychain])
after(() => { ran(["security", "delete-keychain", keychain]) })
run(["security", "unlock-keychain", "-p", "proof", keychain])
// macOS 15 signs from a keychain only if it is in the search list. A person's list is never touched: only that of GitHub's machine, which is thrown away.
if (process.env.GITHUB_ACTIONS === "true") {
  const listed = run(["security", "list-keychains", "-d", "user"]).split("\n").map((l) => l.trim().replace(/^"|"$/g, "")).filter(Boolean)
  const list = (...all: string[]) => run(["security", "list-keychains", "-d", "user", "-s", ...all])
  list(keychain, ...listed)
  unlist = () => list(...listed)
  after(() => unlist())
}
for (const who of ["Maker", "Other"]) {
  writeFileSync(join(tmp, "cnf"), "[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=Stand-in " + who + "\n[ext]\nbasicConstraints=critical,CA:false\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=critical,codeSigning\n")
  run(["/usr/bin/openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "key", "-out", "crt", "-config", "cnf"])
  run(["/usr/bin/openssl", "pkcs12", "-export", "-inkey", "key", "-in", "crt", "-out", "p12", "-passout", "pass:x"])
  if (who === "Maker" && (elsewhere || sealer)) { cpSync(join(tmp, "p12"), join(tmp, "maker.p12")); writeFileSync(join(tmp, "maker.p12.password"), "x\n"); run(["chmod", "600", "maker.p12", "maker.p12.password"]) }
  run(["security", "import", "p12", "-P", "x", "-f", "pkcs12", "-k", keychain, "-T", "/usr/bin/codesign"])
}
for (const f of ["key", "crt", "p12", "cnf"]) rmSync(join(tmp, f))
run(["security", "set-key-partition-list", "-S", "apple-tool:,apple:", "-k", "proof", keychain])

// ---- The host: a lasting address leads to a short-lived one, good for one ask

type Trick = (req: IncomingMessage, res: ServerResponse, body: Buffer, name: string) => void
let served: Record<string, Buffer> = {}
let tricks: Record<string, Trick> = {}
let asks: { at: string; range: string }[] = []
let tokens = 0
const live = new Set<string>()
const whole = (req: IncomingMessage, res: ServerResponse, body: Buffer, most = Infinity) => {
  const from = Number(/^bytes=(\d+)-$/.exec(req.headers.range ?? "")?.[1] ?? 0)
  if (from >= body.length) { res.writeHead(416).end(); return }
  res.writeHead(from ? 206 : 200, { "content-length": body.length - from, ...(from ? { "content-range": "bytes " + from + "-" + (body.length - 1) + "/" + body.length } : {}) })
  const part = body.subarray(from)
  if (part.length <= most) res.end(part)
  else res.write(part.subarray(0, most), () => setTimeout(() => res.destroy(), 900))
}
const redirect = (res: ServerResponse, name: string) => { const t = "/short/" + ++tokens + "/"; live.add(t + name); res.writeHead(302, { location: t + name }).end() }
const server = createServer((req, res) => {
  const at = req.url!
  asks.push({ at, range: req.headers.range ?? "" })
  const name = decodeURIComponent(at.split("/").pop()!)
  const body = served[name]
  if (!body) { res.writeHead(404).end(); return }
  if (at.startsWith("/short/")) {
    if (!live.delete(at)) { res.writeHead(403).end("expired"); return }
    const t = tricks["short"]
    if (t) t(req, res, body, name); else whole(req, res, body)
    return
  }
  const t = tricks[name.endsWith(".zip") ? "zip" : name.endsWith(".sig") ? "sig" : "feed"]
  if (t) t(req, res, body, name); else if (name.endsWith(".zip")) redirect(res, name); else whole(req, res, body)
})
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r))
const base = "http://127.0.0.1:" + (server.address() as AddressInfo).port + "/d/maker/stand/"

// ---- Two releases, made by marrow as a maker makes them

const tree = stand()
const text = read(join(tree, "marrow.json")).replace("https://example.com/stand/", () => base)
writeFileSync(join(tree, "marrow.json"), text)
// Made on Linux it is signed with the same certificate, so what one system signed and what the other did meet all the way below.
const by = elsewhere ? [] : ["--identity", "Stand-in Maker", "--keychain", keychain]
const signedHere = (...words: string[]) => released([...words, ...by, "--no-timestamp"], tree, join(tmp, "maker.p12"))
const marrow = (...words: string[]) => { const r = signedHere(...words); if (r.code !== 0) throw new Error(words.join(" ") + "\n" + r.out); return r.out }
function release(build: string, version: string, ...words: string[]) {
  writeFileSync(join(tree, "package.blood"), read(join(tree, "package.blood")).replace(/(version: ")0\.1\.\d+/, "$1" + version))
  mkdirSync(join(tree, "art"), { recursive: true })
  const dist = join(tmp, "dist" + build)
  marrow("build", "--build-number", build, "--dist", dist, ...words)
  return dist
}
const one = release("41", "0.1.0")
writeFileSync(join(tree, "notes.txt"), "Faster.\nAnd \"quieter\".\n")
const two = release("42", "0.1.1", "--notes", "notes.txt", "--rollout", "steps")
const files = (dist: string): Record<string, Buffer> => Object.fromEntries(readdirSync(dist).filter((f) => /\.(json|sig|zip)$/.test(f)).map((f) => [f, readFileSync(join(dist, f))]))
const first = files(one), second = files(two)
const FEED = "latest-mac-arm64.json"
const zipOf = (s: Record<string, Buffer>) => Object.keys(s).find((f) => f.endsWith(".zip"))!
same("--rollout steps signs the same feed for each share, all of one date", [5, 25, 50].map((n) => { const f = JSON.parse(String(second["latest-mac-arm64.rollout-" + n + ".json"])); return [f.rollout, f.date, f.build, !!second["latest-mac-arm64.rollout-" + n + ".json.sig"]] }), [5, 25, 50].map((n) => [n, JSON.parse(String(second[FEED])).date, "42", true]))

// ---- Other releases, made from those by hand, for what no maker would make

const app1 = join(one, "Stand In.app")
let made = 0
type Made = { build: string; version: string; zip: string }
const sign = (path: string, who: string, id: string) => run(["codesign", "--force", "--options", "runtime", "--timestamp=none", "--keychain", keychain, "--sign", who, "--identifier", id, path])
/** An application of another build, with what it does and what else is wrong with it, zipped and served by its name. */
function build(o: { build: string; version?: string; name?: string; behaviour?: string; who?: string; id?: string; heavy?: boolean; before?: (app: string) => void; spoil?: (app: string) => void; zip?: (dir: string, zip: string) => void }): Made {
  const dir = join(tmp, "made" + ++made)
  mkdirSync(dir)
  const name = o.name ?? "Stand In", app = join(dir, name + ".app"), version = o.version ?? "0.1." + (Number(o.build) - 41), id = o.id ?? ID
  run(["cp", "-Rc", app1, app])
  for (const [k, v] of [["CFBundleVersion", o.build], ["CFBundleShortVersionString", version], ["CFBundleIdentifier", id], ["CFBundleName", name], ["CFBundleDisplayName", name]]) run(["plutil", "-replace", k, "-string", v, join(app, "Contents/Info.plist")])
  if (o.behaviour) writeFileSync(join(app, "Contents/Resources/behaviour"), o.behaviour)
  if (o.heavy) writeFileSync(join(app, "Contents/Resources/heavy"), randomBytes(4 << 20))
  if (o.heavy) writeFileSync(join(app, "Contents/Resources/Größe 見本.txt"), "a name that is not ASCII")
  o.before?.(app)
  sign(app, o.who === "ad hoc" ? "-" : "Stand-in " + (o.who ?? "Maker"), id)
  o.spoil?.(app)
  const zip = "S-" + made + ".zip"
  if (o.zip) o.zip(dir, join(dir, zip)); else run(["ditto", "-c", "-k", "--keepParent", app, join(dir, zip)])
  served[zip] = readFileSync(join(dir, zip))
  return { build: o.build, version, zip }
}
const sum = (b: Buffer) => createHash("sha256").update(b).digest("hex")
let minute = 0
/** Serves a feed for m, newer than any before it, signed by who, with changes of over. */
function announce(m: Made, over: Record<string, unknown> = {}, who = "Maker", signedId = ID) {
  const b = served[m.zip]
  const date = new Date(Date.now() + ++minute * 60000).toISOString().slice(0, 19) + "Z"
  const f = { feed: 1, id: ID, channel: "latest", version: m.version, build: m.build, date, os: "mac", arch: "arm64", min_os: "15.0", rollout: 100, withdrawn: [], notes: "", files: [{ url: base + m.zip, size: b.length, sha256: sum(b) }], ...over }
  put(Buffer.from(JSON.stringify(f)), who, signedId)
  return f
}
function feedSign(f: string, who: string, signedId = ID) {
  rmSync(f + ".sig", { force: true })
  run(["codesign", "--force", "--timestamp=none", "--keychain", keychain, "--sign", who === "ad hoc" ? "-" : "Stand-in " + who, "--identifier", signedId + ".feed." + sum(readFileSync(f)), "--detached", f + ".sig", f])
}
function put(feed: Buffer, who = "Maker", signedId = ID, name = FEED) {
  const f = join(tmp, "feed")
  writeFileSync(f, feed)
  feedSign(f, who, signedId)
  served[name] = feed
  served[name + ".sig"] = readFileSync(f + ".sig")
}

// ---- A person's Mac

type Mac = { dir: string; home: string; app: string; up: string }
let macs = 0
function mac(from = app1, at?: string): Mac {
  const dir = at ?? join(tmp, "mac" + ++macs), home = join(dir, "home"), app = join(dir, "Applications/Stand In.app")
  mkdirSync(join(home, "Library/Application Support"), { recursive: true })
  mkdirSync(join(home, "stand"), { recursive: true })
  mkdirSync(join(dir, "Applications"), { recursive: true })
  // Another disk takes no clone, and cp of macOS 15 does not copy instead.
  run(["cp", at ? "-R" : "-Rc", from, app])
  asks = []; tricks = {}
  return { dir, home, app, up: join(home, "Library/Application Support", ID, "update") }
}
const open = (m: Mac, env: Record<string, string> = {}) => { const k = spawn(join(m.app, "Contents/MacOS/stand"), [], { env: { ...process.env, HOME: m.home, ...env }, stdio: "ignore", cwd: "/" }); k.on("error", () => {}); return k }
const log = (m: Mac) => { try { return read(join(m.home, "stand/log")) } catch { return "" } }
const tell = (m: Mac, word: string) => { writeFileSync(join(m.home, "stand/word"), word); renameSync(join(m.home, "stand/word"), join(m.home, "stand/do")) }
async function until(what: string, ok: () => boolean, m: Mac, seconds = 40) {
  for (let i = 0; i < seconds * 20; i++) { if (ok()) { holds(what, true); return } await sleep(50) }
  holds(what, false, log(m) + "\nin update: " + (existsSync(m.up) ? readdirSync(m.up) : "none") + "\nasked: " + JSON.stringify(asks.slice(-12)))
}
const says = (m: Mac, words: string, what = words, seconds?: number) => until(what, () => log(m).includes(words), m, seconds)
const running = (m: Mac) => ran(["pgrep", "-f", m.dir + "/"]).out.trim().split("\n").filter(Boolean)
after(() => { for (const p of ran(["pgrep", "-f", tmp + "/(mac|disk)"]).out.trim().split("\n").filter(Boolean)) ran(["kill", "-9", p]) })
async function quit(m: Mac) { if (running(m).length) tell(m, "quit"); for (let none = 0; none < 3; none++) { await until("all that ran is gone", () => running(m).length === 0, m); await sleep(100) } }
/** All of it ended at once, as the power goes: nothing is installed then. */
async function killed(m: Mac) { ran(["kill", "-9", ...running(m)]); await until("all is dead", () => running(m).length === 0, m) }
const starts = (m: Mac, version: string) => log(m).split(version + " starts").length - 1
const intact = (m: Mac) => ran(["codesign", "--verify", "--strict", "--deep", m.app]).code === 0
const buildOf = (m: Mac) => run(["plutil", "-extract", "CFBundleVersion", "raw", join(m.app, "Contents/Info.plist")]).trim()
/** What is there and should not be. A fetch stopped as it wrote may leave its half of a file, which the next one takes away. */
const left = (m: Mac) => (existsSync(m.up) ? readdirSync(m.up).filter((f) => !["kept", "tried", ".lock.lock", ".net.lock", "feed", "feed.sig"].includes(f) && !f.startsWith(".kept.blood-tmp-")) : [])
/** The app is as it was: its build, its signature, and nothing left of what was refused. */
function untouched(what: string, m: Mac, b = "41") {
  same(what + ": the app is as it was", buildOf(m), b)
  run(["codesign", "--verify", "--strict", "--deep", m.app])
  same(what + ": nothing of it is left", left(m), [])
}
const NOT_SIGNED = "The download is not signed by this app's maker", ODD = "The download holds something other than this app", NEWS = "The news of updates is not signed by this app's maker"
/** Which names stood in the updater's folder, however shortly, while what ran. */
async function seen(m: Mac, what: () => Promise<unknown>): Promise<Set<string>> {
  const names = new Set<string>()
  let on = true
  const look = (async () => { while (on) { if (existsSync(m.up)) for (const f of readdirSync(m.up)) names.add(f); await sleep(1) } })()
  await what()
  on = false
  await look
  return names
}
/** What came of a check is told by the state first, so that no fact stands on the words alone: nothing is ready, and
 *  nothing is unpacked that is known for bad before. */
async function refused(what: string, says_: string, m = mac(), b = "41", unpacked: "never" | "perhaps" = "never") {
  open(m)
  await says(m, "starts")
  const names = await seen(m, async () => {
    tell(m, "check")
    await until(what + ": something comes of it", () => /State\.(Ready|Newest|Refused|Failed)/.test(log(m)), m)
  })
  holds(what + " is not taken", !log(m).includes("State.Ready"), log(m))
  if (unpacked === "never") holds(what + " is not even unpacked", !names.has("fresh") && !names.has("new"), [...names])
  holds(what + " is refused with a reason", log(m).includes(says_), log(m))
  await quit(m)
  untouched(what, m, b)
  return m
}
const zipAsks = () => asks.filter((a) => a.at.endsWith(".zip"))

// ---- An app whose main does not ask first whether it was started as a role

{
  const m = mac()
  const role = spawnSync(join(m.app, "Contents/MacOS/stand"), ["--marrow-update", "look", String(process.pid), "", "program"], { env: { ...process.env, HOME: m.home, STAND_FORGOT: "1" }, timeout: 20000, encoding: "utf8" })
  same("started as a role it ends at once, and starts nothing", [role.status, log(m).includes("quits"), spawnSync("pgrep", ["-f", m.app], { encoding: "utf8" }).stdout.trim()], [70, false, ""])
}

// ---- From 0.1.0 to 0.1.1 by itself, and back

{
  served = { ...second }
  const m = mac()
  open(m, { STAND_FIRST_MS: "300" })
  await says(m, "Version 0.1.1 is ready. Restart to use it.", "an update is found, fetched and proved with nobody asking")
  holds("nothing is said before there is something to do", !log(m).includes("Checking") && !log(m).includes("Downloading"), log(m))
  holds("the maker's words come with it", log(m).includes('And "quieter".'), log(m))
  same("until it restarts the app is as it was", buildOf(m), "41")
  tell(m, "restart")
  await says(m, "0.1.1 starts", "the new build starts in its place")
  same("it stands where the old one stood", buildOf(m), "42")
  holds("the old one is kept while the new one is on trial", existsSync(join(m.up, "new")) && existsSync(join(m.up, "trial")))
  await until("once it is well the old one goes", () => left(m).length === 0, m)
  await quit(m)

  // The maker takes 42 back: marrow writes and signs the feed.
  marrow("rollback", "42", "--to", join(one, FEED), "--from", join(two, FEED), "--dist", join(tmp, "back"))
  served = { ...first, ...files(join(tmp, "back")) }
  open(m)
  tell(m, "check")
  await says(m, "Version 0.1.0 is back in place of this one. Restart to use it.", "a build taken back goes to the one before it")
  tell(m, "restart")
  await until("the older build starts", () => log(m).split("0.1.0 starts").length === 3, m)
  same("and stands there", buildOf(m), "41")
  tell(m, "quit")
  await until("a new build that quits at once in good order is well", () => left(m).length === 0 && running(m).length === 0, m)
  asks = []
  served = { ...second }
  const half = join(m.up, ".kept.blood-tmp-1-1")
  writeFileSync(half, "{")
  open(m)
  tell(m, "check")
  await says(m, "This is the newest version.", "a feed from before, served again, is no news")
  same("what a stopped fetch had half written is taken away", existsSync(half), false)
  await quit(m)
  same("and nothing was asked for", zipAsks(), [])
}
for (const [what, words, expect] of [["with no --identity", ["rollback", "42", "--to", join(one, FEED)], "Developer ID Application to sign with, and there is none"], ["of a build that is not above", ["rollback", "41", "--to", join(one, FEED), "--from", join(two, FEED), "--identity", "Stand-in Maker"], "is not above 41"]] as const) {
  // With no identity named one is looked for: in the keychain made here, which holds no Developer ID.
  const r = ran(["./marrow", ...words, "--dist", join(tmp, "back"), "--keychain", keychain], tree, { APPLE_SIGNING_IDENTITY: "" })
  holds("a withdrawal " + what + " is refused", r.code === 2 && r.out.includes(expect), r.out)
}
{
  // The feed gone back to is believed as an app believes one, and so is the one it takes the place of.
  const back = (to: string, from: string) => signedHere("rollback", "42", "--to", to, "--from", from, "--dist", join(tmp, "none"))
  const feed = Buffer.from(String(first[FEED]).replace('"notes": ""', '"notes": "words of whoever served this"'))
  for (const who of ["Other", "ad hoc", "Maker"]) {
    const f = join(tmp, "theirs.json")
    writeFileSync(f, feed)
    feedSign(f, who)
    const as = [back(f, join(two, FEED)), back(join(one, FEED), f)].map((r) => r.code)
    same("a withdrawal to or from a feed signed by " + who, as, who === "Maker" ? [0, 0] : [2, 2])
    same("a feed is made of it only when it is the maker's: " + who, existsSync(join(tmp, "none", FEED)), who === "Maker")
  }
  const ahead = join(tmp, "ahead.json")
  writeFileSync(ahead, String(second[FEED]).replace(/"date": "\d+/, '"date": "2999'))
  feedSign(ahead, "Maker")
  const r = back(join(one, FEED), ahead)
  holds("a withdrawal that apps would take for old news is refused", r.code === 2 && r.out.includes("they would ignore this one"), r.out)
  const n = ran(["./marrow", "rollback", "--dist", join(tmp, "empty"), "--identity", "Stand-in Maker", "--keychain", keychain], tree)
  holds("and so is one that does not say where to go back to", n.code === 2 && n.out.includes("--to"), n.out)
}
{
  const f = join(tmp, "changed.json")
  writeFileSync(f, String(first[FEED]).replace('"rollout": 100', '"rollout": 99'))
  writeFileSync(f + ".sig", first[FEED + ".sig"])
  holds("a withdrawal to a changed feed is refused", signedHere("rollback", "42", "--to", f, "--from", join(two, FEED)).code !== 0)
}

// ---- A feed that is not the maker's

const good = build({ build: "42", heavy: true })
{
  announce(good)
  served[FEED] = Buffer.from(String(served[FEED]).replace('"rollout":100', '"rollout":101'))
  const m = await refused("a feed changed on the way", NEWS)
  same("nothing it names is asked for", zipAsks(), [])
  void m
}
announce(good, {}, "Other"); await refused("a feed another signed", NEWS)
announce(good, {}, "Maker", "com.example.other"); await refused("a feed signed for another app", NEWS)
{ announce(good); const sig = served[FEED + ".sig"]; announce(good, { version: "0.1.9" }); served[FEED + ".sig"] = sig; await refused("a feed beside another feed's signature", NEWS) }
served[FEED + ".sig"] = Buffer.from("x"); await refused("a feed with no signature", NEWS)
announce(good, { id: "com.example.other" }); await refused("a signed feed for another app", "The feed is for another app.")
announce(good, { channel: "beta" }); await refused("a signed feed of another channel", "The feed is for another channel")
announce(good, { build: "42 or true" }); await refused("a signed feed written wrongly", "is not written as it should be")
announce(good, { min_os: "99.0" }); await refused("a release for a newer macOS", "needs macOS 99.0 or newer")
for (const url of ["file:///etc/hosts.zip", "../../S.zip", "ftp://127.0.0.1/S.zip"]) { announce(good, { files: [{ url, size: 9, sha256: sum(Buffer.from("x")) }] }); await refused("a file at " + url, "names a file at an address that is not one") }
announce(good); served[FEED] = Buffer.concat([served[FEED], Buffer.alloc(300000, 32)]); await refused("a feed too large to be one", "could not be reached")

// ---- Older, held back, shared out

const older = build({ build: "40", version: "0.0.9" })
announce(older); await refused("an older build", "This is the newest version.")
announce(older, { withdrawn: ["39"] }); await refused("an older build when another was taken back", "This is the newest version.")
announce(good, { rollout: 0 }); await refused("a release held back", "This is the newest version.")
{
  // The install's own number decides, and a person's own check does not wait for it.
  announce(good, { rollout: 5 })
  const m = mac()
  mkdirSync(m.up, { recursive: true, mode: 0o700 })
  writeFileSync(join(m.up, "kept"), JSON.stringify({ number: (100 + 50 - (42 * 37) % 100) % 100, failed: [], seen: [], last: "" }))
  open(m, { STAND_FIRST_MS: "200" })
  await until("it looked", () => asks.some((a) => a.at.endsWith(".sig")), m)
  await sleep(1500)
  same("an install outside the share fetches nothing by itself", zipAsks(), [])
  holds("and says nothing", !log(m).includes("|"), log(m))
  tell(m, "check")
  await says(m, "is ready", "a person who asks gets it")
  await quit(m)
}
{
  put(Buffer.from(JSON.stringify({ ...announce(good), channel: "beta" })), "Maker", ID, "beta-mac-arm64.json")
  delete served[FEED]
  const m = mac()
  open(m, { STAND_CHANNEL: "beta" })
  tell(m, "check")
  await says(m, "is ready", "an app that follows another channel reads that one's feed")
  await quit(m)
}

// ---- A download that is cut, expires, is changed or never ends

{
  announce(good)
  const m = mac()
  let cut = 0
  tricks.short = (req, res, body) => whole(req, res, body, cut++ < 2 ? 1500000 : Infinity)
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a download cut twice is whole in the end")
  holds("its progress is told", /Downloading 0\.1\.1, \d+%/.test(log(m)), log(m))
  const lasting = zipAsks().filter((a) => !a.at.startsWith("/short")), short = zipAsks().filter((a) => a.at.startsWith("/short"))
  holds("each time from the lasting address, for the rest alone", lasting.length === 3 && /^bytes=[1-9]\d+-$/.test(lasting[1].range) && /^bytes=[1-9]\d+-$/.test(lasting[2].range), JSON.stringify(asks))
  holds("never from a short-lived one again", new Set(short.map((a) => a.at)).size === short.length, JSON.stringify(asks))
  await quit(m)
}
{
  const m = mac()
  let cut = 0
  tricks.short = (req, res, body) => { if (cut++ === 0) whole(req, res, body, 1500000); else res.writeHead(200, { "content-length": body.length }).end(body) }
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a host that ignores the range has it from the start")
  await quit(m)
}
{
  const m = mac()
  tricks.short = (_req, res, body) => { res.writeHead(200, { "content-length": body.length }); res.write(body.subarray(0, 2000000)) }
  open(m)
  tell(m, "check")
  await until("half of it is here", () => left(m).some((f) => f.endsWith(".part")) && log(m).includes("Downloading"), m)
  await sleep(500)
  await quit(m)
  same("an app that quits leaves only what it holds", left(m).length, 1)
  asks = []; tricks = {}
  open(m)
  tell(m, "check")
  await says(m, "is ready", "and goes on with it the next time")
  holds("from where it was", /^bytes=[1-9]\d+-$/.test(zipAsks()[0].range), JSON.stringify(asks))
  await killed(m)
  open(m)
  await until("what is ready is told as the app starts", () => log(m).split("is ready").length === 3, m)
  await quit(m)
}
const changed = (_: IncomingMessage, res: ServerResponse, body: Buffer) => { const b = Buffer.from(body); b[b.length >> 1] ^= 1; res.writeHead(200, { "content-length": b.length }).end(b) }
{ const m = mac(); tricks.short = changed; await refused("a file changed on the way", "What was downloaded is not what the app's maker signed", m); same("after one more try", zipAsks().filter((a) => a.at.startsWith("/short")).length, 2) }
{
  // Another release of the very same version and build, the maker's too: only the feed's checksum tells it apart.
  const m = mac(), other = build({ build: "42" })
  tricks.short = (_q, res) => { const b = served[other.zip]; res.writeHead(200, { "content-length": b.length }).end(b) }
  await refused("a release of the maker's that is not the one the feed names", "What was downloaded is not what the app's maker signed", m)
}
{
  const m = mac(), size = served[good.zip].length
  let sent = 0
  tricks.short = (_q, res) => { res.writeHead(200); const more = () => { if (!res.destroyed) res.write(Buffer.alloc(1 << 16), (e) => { if (!e) { sent += 1 << 16; setImmediate(more) } }) }; more() }
  await refused("a file that never ends", "What was downloaded is not what the app's maker signed", m)
  // What stands between the two programs, in the system and in curl, is a few megabytes at most for each try.
  holds("no more of it is taken than the feed's size, twice", sent > size && sent < 2 * (size + (8 << 20)), sent + " bytes sent, the feed says " + size)
}
for (const [what, location] of [["a redirect to a file of this Mac", "file:///etc/hosts"], ["a redirect to another scheme", "ftp://127.0.0.1/x.zip"], ["a redirect that goes round", ""]]) {
  const m = mac()
  tricks.zip = (_q, res, _b, name) => { res.writeHead(302, { location: location || base + name }).end() }
  await refused(what, "could not be reached", m)
}
{ const m = mac(); tricks.feed = tricks.sig = tricks.zip = (_q, res) => { res.writeHead(503).end() }; await refused("a host that is down", "could not be reached", m) }

// ---- A release the maker signed for, that is not this app

const bad = async (what: string, m: Made, says_: string) => { announce(m); await refused(what, says_, mac(), "41", says_ === ODD ? "never" : "perhaps") }
await bad("an application another signed", build({ build: "42", who: "Other" }), NOT_SIGNED)
await bad("an application signed ad hoc", build({ build: "42", who: "ad hoc" }), NOT_SIGNED)
await bad("another application of the same maker", build({ build: "42", id: "com.example.other" }), NOT_SIGNED)
await bad("a build that is not the feed's", { ...build({ build: "40" }), build: "42" }, NOT_SIGNED)
await bad("an application changed after it was signed", build({ build: "42", spoil: (a) => writeFileSync(join(a, "Contents/Resources/LICENCE"), "mine") }), NOT_SIGNED)
await bad("a program changed after it was signed", build({ build: "42", spoil: (a) => { const f = join(a, "Contents/MacOS/stand"), b = readFileSync(f); b[b.length >> 1] ^= 1; writeFileSync(f, b) } }), NOT_SIGNED)
await bad("an application with a file added", build({ build: "42", spoil: (a) => writeFileSync(join(a, "Contents/Resources/more"), "x") }), NOT_SIGNED)
await bad("a helper changed after it was signed", build({ build: "42", spoil: (a) => { const f = join(a, "Contents/MacOS/stand-true"), b = readFileSync(f); b[8000] ^= 1; writeFileSync(f, b); holds("which only a look into it finds", ran(["codesign", "--verify", "--strict", a]).code === 0) } }), NOT_SIGNED)
await bad("an application with a link in it", build({ build: "42", before: (a) => symlinkSync("LICENCE", join(a, "Contents/Resources/link")) }), ODD)
{
  // The same, whose maker signed it link and all, with a list that says it came from a system that has no links: only a
  // look at what was laid out finds it.
  const m = build({ build: "42", before: (a) => symlinkSync("LICENCE", join(a, "Contents/Resources/link")) })
  const b = served[m.zip]
  for (let i = 0; i < b.length - 46; i++) if (b.readUInt32LE(i) === 0x02014b50) b[i + 5] = 0
  writeFileSync(join(tmp, "hides.zip"), b)
  holds("its list shows no link", !/^l/m.test(run(["zipinfo", join(tmp, "hides.zip")])))
  announce(m)
  await refused("an application whose list hides its link", ODD, mac(), "41", "perhaps")
}
await bad("a zip with two things in it", build({ build: "42", zip: (d, z) => { writeFileSync(join(d, "more"), "x"); run(["zip", "-qry", z, "Stand In.app", "more"], d) } }), ODD)
await bad("a zip that is none", (() => { const x = build({ build: "42" }); served[x.zip] = randomBytes(5000); return x })(), ODD)
/** The names of a zip's files changed in place: only ones as long, in its list, beside its files, or both. */
function renamed(from: string, to: string, where: "list" | "files" | "both"): Made {
  const x = build({ build: "42", zip: (d, z) => { mkdirSync(join(d, "Stand In.app/Contents/Resources/zz"), { recursive: true }); writeFileSync(join(d, "Stand In.app/Contents/Resources/zz/escaped"), "x"); run(["zip", "-qry", z, "Stand In.app"], d) } })
  const b = served[x.zip]
  if (from.length !== to.length) throw new Error("not as long: " + to)
  let n = 0
  for (let i = b.indexOf(from); i >= 0; i = b.indexOf(from, i + 1)) {
    const inList = b.readUInt32LE(i - 46) === 0x02014b50
    if (where === "both" || (where === "list") === inList) { b.write(to, i); n++ }
  }
  if (!n) throw new Error("no name changed")
  return x
}
const inside = "Stand In.app/Contents/Resources/zz/escaped"
const climbs = "Stand In.app/../../../../../../../escaped!".padEnd(inside.length, "!").slice(0, inside.length)
for (const where of ["both", "list", "files"] as const) {
  const m = renamed(inside, climbs, where)
  announce(m)
  const at = await refused("a zip with a path that climbs out (" + where + ")", "so it was thrown away", mac(), "41", where === "files" ? "perhaps" : "never")
  same("nothing was written outside the app's own place", run(["find", at.dir, tmp, "-maxdepth", "1", "-name", "escaped*"]), "")
}
announce(renamed(inside, ("/" + join(tmp, "x").slice(1) + "/escaped").length <= inside.length ? inside.replace(/^./, "/") : inside.replace(/^./, "/"), "both")); await refused("a zip with a path from the root", ODD)

// ---- Changed between the proof and the use

/** When the app's bundle was last put anywhere: a swap changes it, though it be undone at once. */
const putAt = (m: Mac) => String(statSync(m.app, { bigint: true }).ctimeNs)
/** What the person was told by a window, which is a file here, and it is taken away. */
const word = (m: Mac) => { const f = join(m.up, "word"); if (!existsSync(f)) return ""; const t = read(f); rmSync(f); return t }

{
  announce(good)
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits")
  writeFileSync(join(m.up, "new/Stand In.app/Contents/Resources/LICENCE"), "mine")
  const stood = putAt(m)
  tell(m, "restart")
  await until("one changed while it waited is not put in place, and the app starts again", () => log(m).split("0.1.0 starts").length === 3, m)
  await quit(m)
  same("nor for a moment", putAt(m), stood)
  untouched("a release changed while it waited", m)
}
{
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits again")
  // Held open before, written to the moment the swap is announced: after its last proof.
  const fd = openSync(join(m.up, "new/Stand In.app/Contents/Resources/LICENCE"), "r+")
  tell(m, "restart")
  while (!existsSync(join(m.up, "journal"))) await new Promise((r) => setImmediate(r))
  writeSync(fd, "mine", 0)
  closeSync(fd)
  await until("one changed as it is swapped in is proved again where it stands, and swapped out", () => log(m).split("0.1.0 starts").length === 3, m)
  holds("it was never started", !log(m).includes("0.1.1 starts"), log(m))
  await quit(m)
  untouched("a release changed as it was swapped in", m)
}
{
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits once more")
  const old = { ...served }
  announce(build({ build: "40" }))
  for (const f of ["", ".sig"]) writeFileSync(join(m.up, "ready" + f), served[FEED + f])
  rmSync(join(m.up, "new"), { recursive: true })
  mkdirSync(join(m.up, "new"))
  run(["ditto", "-x", "-k", join(tmp, "made" + made, "S-" + made + ".zip"), join(m.up, "new")])
  tell(m, "restart")
  await until("an older release of the maker's put where the new one waited is not taken", () => log(m).split("0.1.0 starts").length === 3, m)
  await quit(m)
  same("the app is as it was", buildOf(m), "41")
  served = old
}

{
  // A link where the download goes, and a file there that has another name as well.
  for (const how of ["link", "second name"]) {
    const f = announce(good)
    const m = mac()
    mkdirSync(m.up, { recursive: true, mode: 0o700 })
    const theirs = join(m.dir, "theirs"), part = join(m.up, f.files[0].sha256 + ".part")
    writeFileSync(theirs, "precious ".repeat(40))
    if (how === "link") symlinkSync(theirs, part); else linkSync(theirs, part)
    open(m)
    tell(m, "check")
    await says(m, "is ready", "a " + how + " where the download goes does not keep an app from its update")
    same("and nothing is written through it", read(theirs), "precious ".repeat(40))
    await quit(m)
  }
}

// ---- Restart always brings an app back

{
  // Another start of the app is at work, on a host that does not answer: it holds nothing the restart needs.
  announce(good)
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits while another start of the app asks for news")
  tricks.feed = () => {}
  const other = spawn(join(m.app, "Contents/MacOS/stand"), ["--marrow-update", "fetch", "1", "", "quiet"], { env: { ...process.env, HOME: m.home }, stdio: "ignore", cwd: "/" })
  await until("which has asked", () => asks.filter((a) => a.at.endsWith(".json")).length === 2, m)
  tell(m, "restart")
  await says(m, "0.1.1 starts", "the update takes the app's place all the same", 9)
  other.kill("SIGKILL")
  tell(m, "quit")
  await says(m, "0.1.1 quits", "and quits when told")
  // What still asks the silent host gives up by itself, later than a proof waits.
  for (const p of running(m)) ran(["kill", "-9", p])
}
for (const how of ["the lock held", "its folder gone", "itself changed"]) {
  announce(good)
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits, " + how)
  let holder
  if (how === "the lock held") {
    await until("nobody else holds it", () => ran(["lockf", "-s", "-k", "-t", "0", join(m.up, ".lock.lock"), "true"]).code === 0, m)
    holder = spawn("lockf", ["-k", join(m.up, ".lock.lock"), "sleep", "30"], { stdio: "ignore" })
    await sleep(300)
  }
  if (how === "its folder gone") { renameSync(m.up, m.up + ".away"); symlinkSync(m.up + ".away", m.up) }
  if (how === "itself changed") writeFileSync(join(m.app, "Contents/Resources/LICENCE"), "mine")
  tell(m, "restart")
  if (how === "itself changed") {
    // Never an app gone without a word, nor one started that its maker did not sign.
    await until("an app that was changed is not started again, and the person is told", () => existsSync(join(m.up, "word")), m)
    same("in plain words", word(m), "Stand In was not started again\nThis copy was changed after its maker signed it. Download it again.")
    await until("all is over", () => running(m).length === 0, m)
    same("it did not start", log(m).split("0.1.0 starts").length, 2)
  } else await until("with " + how + " the app is back as it was", () => log(m).split("0.1.0 starts").length === 3, m)
  same("and it is the build it was", buildOf(m), "41")
  holder?.kill("SIGKILL")
  ran(["pkill", "-9", "-f", m.up + "/.lock.lock"])
  await quit(m)
}

// ---- A new build that does not start well

for (const behaviour of ["crash", "mute"]) {
  announce(build({ build: "43", behaviour }))
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a build that will " + behaviour + " is fetched like any")
  tell(m, "restart")
  await says(m, "0.1.2 starts", "it starts")
  if (behaviour === "mute") {
    await sleep(6000)
    holds("one that runs on is left alone, on trial still", buildOf(m) === "43" && existsSync(join(m.up, "trial")), log(m))
    for (const p of ran(["pgrep", "-f", m.app + "/Contents/MacOS/stand$"]).out.trim().split("\n")) ran(["kill", "-9", p])
  }
  await says(m, "Version 0.1.2 did not start well, so this one is back.", "the one before is back, and says so")
  untouched("a build that did not start well", m)
  asks = []
  tell(m, "check")
  await says(m, "it is not tried again", "it is not tried again")
  same("nor asked for", zipAsks(), [])
  announce(build({ build: "44" }))
  tell(m, "check")
  await says(m, "Version 0.1.3 is ready", "the next one is")
  await quit(m)
}

// The old build, changed while the new one is on trial or as it is put back: it is never started, and the person is told.
for (const when of ["while it waits", "as it is put back"]) {
  announce(build({ build: "43", behaviour: "mute" }))
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits that will fall")
  tell(m, "restart")
  await says(m, "0.1.2 starts", "it starts, and the old build waits")
  const old = join(m.up, "new/Stand In.app/Contents/Resources/LICENCE")
  const fd = openSync(old, "r+")
  if (when === "while it waits") writeSync(fd, "mine", 0)
  const stood = putAt(m)
  for (const p of ran(["pgrep", "-f", m.app + "/Contents/MacOS/stand$"]).out.trim().split("\n")) ran(["kill", "-9", p])
  if (when === "as it is put back") {
    // Held open before, written to the moment it stands in the app's place: after its last proof but one.
    while (putAt(m) === stood) await new Promise((r) => setImmediate(r))
    writeSync(fd, "mine", 0)
  }
  closeSync(fd)
  await until("an old build changed " + when + " is not brought back without a word", () => existsSync(join(m.up, "word")), m)
  await until("all is over then", () => running(m).length === 0, m)
  same("the person hears what fell and what to do", word(m), "Stand In 0.1.2 did not start well\nThe version before it is no longer as its maker signed it, so it was not put back. Download Stand In again from where you got it.")
  same("the old build was never started", log(m).split("0.1.0 starts").length, 2)
  if (when === "while it waits") same("nor put in place for a moment", putAt(m), stood)
  untouched("a way back that is none", m, "43")
  open(m)
  await until("what stands there can be opened again", () => log(m).split("0.1.2 starts").length === 3, m)
  for (const p of running(m)) ran(["kill", "-9", p])
}

// Two copies of one build: what one does on trial is no other's to end.
{
  announce(build({ build: "43", behaviour: "mute" }))
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits for one of two copies")
  tell(m, "restart")
  await says(m, "0.1.2 starts", "it is on trial in one")
  const two = join(m.dir, "Another")
  mkdirSync(two)
  run(["cp", "-Rc", m.app, two])
  const k = spawn(join(two, "Stand In.app/Contents/MacOS/stand"), ["--marrow-update", "well", "1", "", ""], { env: { ...process.env, HOME: m.home }, stdio: "ignore" })
  await new Promise((r) => k.on("exit", r))
  holds("the other cannot say for it that it is well", existsSync(join(m.up, "trial")) && !existsSync(join(m.up, "well")))
  for (const p of ran(["pgrep", "-f", m.app + "/Contents/MacOS/stand$"]).out.trim().split("\n")) ran(["kill", "-9", p])
  await says(m, "Version 0.1.2 did not start well", "so one that falls is still swapped back")
  await quit(m)
}

// ---- The power goes while a new build is on trial

for (const behaviour of ["", "crash"]) {
  announce(build({ build: "43", behaviour: "mute" }))
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits before the power goes")
  tell(m, "restart")
  await says(m, "0.1.2 starts", "it is on trial")
  // At once, as power goes: one by one the watcher outlives the app and puts the old build back.
  ran(["kill", "-9", ...running(m)])
  await until("all is dead", () => running(m).length === 0, m)
  same("the new build stands there, unproved by use", [buildOf(m), existsSync(join(m.up, "journal"))], ["43", true])
  if (behaviour === "crash") {
    // It opens and falls before it is well: the look it began follows it to its end.
    const k = open(m)
    await until("its next start is followed", () => ran(["pgrep", "-f", m.dir + "/.*look"]).out.trim() !== "", m)
    await sleep(700)
    k.kill("SIGKILL")
    await says(m, "Version 0.1.2 did not start well", "one that falls then is swapped back")
    untouched("a build that fell after the power went", m)
  } else {
    open(m)
    await until("its next start is followed too", () => ran(["pgrep", "-f", m.dir + "/.*look"]).out.trim() !== "", m)
    tell(m, "quit")
    await until("one that quits then in good order is well", () => left(m).length === 0 && running(m).length === 0, m)
    same("and stays", buildOf(m), "43")
  }
  await quit(m)
}

{
  // Between the word that a swap comes and the swap itself.
  announce(build({ build: "44" }))
  const m = mac()
  open(m)
  tell(m, "check")
  await says(m, "is ready", "a release waits before the power goes sooner")
  await killed(m)
  writeFileSync(join(m.up, "trial"), "44")
  writeFileSync(join(m.up, "journal"), JSON.stringify({ bundle: m.app, from: "41", from_version: "0.1.0", to: "44", to_version: "0.1.3" }))
  open(m)
  await until("a swap that was never made is forgotten, and the release still waits", () => log(m).split("is ready").length === 3 && !existsSync(join(m.up, "journal")), m)
  tell(m, "restart")
  await says(m, "0.1.3 starts", "and is taken as any")
  await quit(m)
  same("it stands there", buildOf(m), "44")
}

// ---- An app that is quit starts the next time as the new version

/** A release that waits in an open app. */
async function waits(m: Mac, what: string, env: Record<string, string> = {}) { open(m, env); await says(m, "starts"); tell(m, "check"); await says(m, "is ready", what) }
{
  announce(good)
  const m = mac()
  await waits(m, "a release waits for an app that will be quit")
  await quit(m)
  same("quit, it is the new version, and nothing was started", [buildOf(m), intact(m), starts(m, "0.1.1")], ["42", true, 0])
  await sleep(1500)
  same("nor later", [starts(m, "0.1.1"), running(m)], [0, []])
  open(m)
  await says(m, "0.1.1 starts", "the next start is the new version")
  await until("which is well, and the old one goes", () => left(m).length === 0, m)
  await quit(m)
  same("nothing was said of it", log(m).split("\n").filter((l) => l.startsWith("0.1.1") && l.includes("|")), [])
}
{
  announce(build({ build: "43", behaviour: "fall" }))
  const m = mac()
  await waits(m, "a release waits that will fall at its first start")
  await quit(m)
  same("it is taken as any", [buildOf(m), left(m), log(m)].slice(0, buildOf(m) === "43" ? 1 : 3), ["43"])
  open(m)
  await says(m, "Version 0.1.2 did not start well, so this one is back.", "it falls, and the one before is back and says so")
  untouched("a build that fell after a quit", m)
  tell(m, "check")
  await says(m, "it is not tried again", "it is not tried again")
  await quit(m)
  same("not by a quit either", [buildOf(m), starts(m, "0.1.2")], ["41", 1])
}
{
  // Two copies are open: one was quit and swapped the release in as the other quit to be restarted into it.
  announce(good)
  const m = mac()
  await waits(m, "a release waits, for a copy that is quit and one that is restarted")
  const k = spawn(join(m.app, "Contents/MacOS/stand"), ["--marrow-update", "install", String(running(m)[0]), "", "program"], { env: { ...process.env, HOME: m.home }, stdio: "ignore" })
  await sleep(1000)
  k.kill("SIGSTOP")
  tell(m, "quit")
  await until("the quit swaps it in", () => buildOf(m) === "42" && existsSync(join(m.up, "trial")), m)
  await sleep(1000)
  k.kill("SIGCONT")
  await says(m, "0.1.1 starts", "the restart starts it all the same")
  await until("and watches it, so the old one goes", () => left(m).length === 0, m)
  holds("nobody was told that something is wrong", !existsSync(join(m.up, "word")))
  await quit(m)
}
{
  // One that ends on its first line, before it has opened its updates, is watched from asked() on.
  announce(build({ build: "43", behaviour: "crash" }))
  const m = mac()
  await waits(m, "a release waits that will end on its first line")
  await quit(m)
  same("a quit takes it", buildOf(m), "43")
  const program = join(m.app, "Contents/MacOS/stand"), env = { ...process.env, HOME: m.home }
  same("its program does what a word asks", spawnSync(program, ["--where"], { env, encoding: "utf8" }).status, 0)
  same("and ends as it likes in a terminal", spawnSync(program, [], { env }).status, 3)
  await sleep(4000)
  same("neither is a start of the app", [buildOf(m), running(m)], ["43", []])
  // As the system opens an app: a child of launchd's.
  spawn("/bin/sh", ["-c", '(sleep 0.5; exec "$0") &', program], { env, stdio: "ignore", cwd: "/" })
  await says(m, "Version 0.1.2 did not start well, so this one is back.", "opened, it ends, and the one before is back and says so")
  untouched("a build that ended on its first line", m)
  same("it was opened once", starts(m, "0.1.2"), 2)
  tell(m, "check")
  await says(m, "it is not tried again", "it is not tried again")
  await quit(m)
}
{
  announce(good)
  const m = mac()
  await waits(m, "a release waits for an app that the system opens")
  await quit(m)
  spawn("/bin/sh", ["-c", '(sleep 0.5; exec "$0") &', join(m.app, "Contents/MacOS/stand")], { env: { ...process.env, HOME: m.home }, stdio: "ignore", cwd: "/" })
  await says(m, "0.1.1 starts", "opened by the system, it is the new version")
  await until("and well, so the old one goes", () => left(m).length === 0, m)
  await quit(m)
  same("which it stays", [buildOf(m), starts(m, "0.1.1")], ["42", 1])
}
{
  // One that never reaches its own main has nobody to watch it after a quit, so a quit does not take it.
  writeFileSync(join(tmp, "falls.c"), "int main(void) { return 3; }\n")
  run(["clang", "-mmacosx-version-min=15.0", "-arch", "arm64", "-o", "falls", "falls.c"])
  announce(build({ build: "43", before: (a) => cpSync(join(tmp, "falls"), join(a, "Contents/MacOS/stand")) }))
  const m = mac()
  await waits(m, "a release waits that does not run at all")
  await quit(m)
  same("a quit leaves the app as it is", [buildOf(m), intact(m)], ["41", true])
}
for (const ms of [0, 60, 150, 300, 500, 800, 1200]) {
  announce(good)
  const m = mac()
  await waits(m, "a release waits, and the power goes " + ms + " ms after the quit")
  tell(m, "quit")
  await until("it quits", () => log(m).includes("0.1.0 quits"), m)
  await sleep(ms)
  await killed(m)
  const b = buildOf(m)
  holds("the app is whole, one or the other", intact(m) && (b === "41" || b === "42"), b)
  open(m)
  await until("and opens", () => starts(m, "0.1.0") + starts(m, "0.1.1") === 2, m)
  await quit(m)
  same("then a quit leaves the new version", [buildOf(m), intact(m)], ["42", true])
}
{
  announce(good)
  const m = mac()
  await waits(m, "a release waits, and the folder may no longer be changed")
  run(["chmod", "555", join(m.dir, "Applications")])
  await quit(m)
  same("a quit changes nothing", [buildOf(m), intact(m)], ["41", true])
  run(["chmod", "755", join(m.dir, "Applications")])
}

// ---- An app whose maker gave it another name

{
  // The same app with another "name" in marrow.json, made by marrow: its bundle, its zip and its feed have the new one.
  writeFileSync(join(tree, "marrow.json"), text.replace('"name": "Stand In"', '"name": "Notes 2"'))
  const named = release("45", "0.1.4")
  const before = served
  const nameOf = (m: Mac) => run(["plutil", "-extract", "CFBundleName", "raw", join(m.app, "Contents/Info.plist")]).trim()
  // What is in the folder of applications, the name inside it, its build, and whether its signature holds.
  const stands = (m: Mac) => [readdirSync(join(m.dir, "Applications")), nameOf(m), buildOf(m), intact(m)]
  served = files(named)
  same("the release has the new name everywhere", [existsSync(join(named, "Notes 2.app")), zipOf(served), JSON.parse(String(served[FEED])).name], [true, "Notes-2_latest-0.1.4+45-arm64.zip", "Notes 2"])
  const m = mac()
  await waits(m, "an app with another name is taken for the same app")
  tell(m, "restart")
  await says(m, "0.1.4 starts", "and starts in its place")
  same("under the file name the person has, with the new name inside", stands(m), [["Stand In.app"], "Notes 2", "45", true])
  await until("nothing of the old one stays behind", () => left(m).length === 0, m)
  await quit(m)
  same("its data is where it was, and nowhere else", readdirSync(join(m.home, "Library/Application Support")), [ID])
  open(m)
  await until("it opens again", () => starts(m, "0.1.4") === 2, m)
  announce(build({ build: "46", name: "Notes 2" }))
  tell(m, "check")
  await says(m, "Version 0.1.5 is ready", "and is updated on from there")
  await quit(m)
  same("by a quit too, in the same place", stands(m), [["Stand In.app"], "Notes 2", "46", true])

  // The maker takes it back: the release before has the old name.
  marrow("rollback", "45", "--to", join(one, FEED), "--from", join(named, FEED), "--dist", join(tmp, "renamed-back"))
  served = files(named)
  const b = mac()
  await waits(b, "the app with another name once more")
  await quit(b)
  same("a quit takes it", stands(b), [["Stand In.app"], "Notes 2", "45", true])
  served = { ...first, ...files(join(tmp, "renamed-back")) }
  open(b)
  await says(b, "0.1.4 starts")
  tell(b, "check")
  await says(b, "Version 0.1.0 is back in place of this one", "it is taken back to the one before, which had the old name")
  tell(b, "restart")
  await until("that one starts", () => starts(b, "0.1.0") === 2, b)
  same("as it was", stands(b), [["Stand In.app"], "Stand In", "41", true])
  await until("nothing of the other stays behind", () => left(b).length === 0, b)
  await quit(b)

  announce(build({ build: "47", name: "Notes 2", behaviour: "crash" }))
  const c = mac()
  await waits(c, "one with another name that will fall")
  tell(c, "restart")
  await says(c, "Version 0.1.6 did not start well, so this one is back.", "the one before is back")
  untouched("an app with another name that fell", c)
  same("under its own name", stands(c), [["Stand In.app"], "Stand In", "41", true])
  await quit(c)
  writeFileSync(join(tree, "marrow.json"), text)
  served = before
}

// ---- An app nobody uses restarts by itself, once it says it may

const UNUSED = { STAND_UNUSED_MS: "1500" }
{
  announce(good)
  const m = mac()
  mkdirSync(join(m.home, "stand"), { recursive: true })
  writeFileSync(join(m.home, "stand/busy"), "x")
  await waits(m, "a release waits in an app at work", UNUSED)
  await sleep(6000)
  same("while it is at work it is left alone", [buildOf(m), starts(m, "0.1.1"), existsSync(join(m.up, "tried"))], ["41", 0, false])
  rmSync(join(m.home, "stand/busy"))
  await says(m, "0.1.1 is behind", "with nothing to do and nobody there it restarts, behind the app the person is in")
  same("by itself", [log(m).includes("0.1.0 goes by itself"), buildOf(m)], [true, "42"])
  await until("it is well, and the old one goes", () => left(m).length === 0, m)
  await sleep(4000)
  same("and that was all", [starts(m, "0.1.0"), starts(m, "0.1.1")], [1, 1])
  await quit(m)
}
{
  announce(build({ build: "43", behaviour: "crash" }))
  const m = mac()
  await waits(m, "a release waits that will fall with nobody there", UNUSED)
  await says(m, "Version 0.1.2 did not start well, so this one is back.", "it falls, and the one before is back")
  await sleep(6000)
  same("it is not taken again", [starts(m, "0.1.2"), starts(m, "0.1.0"), buildOf(m)], [1, 2, "41"])
  await quit(m)
}
{
  // The swap cannot be made: the app comes back as it was, and the release still waits. It must not try for ever.
  announce(good)
  const m = mac()
  await waits(m, "a release waits that cannot be installed", UNUSED)
  // From the moment the app is told that it may, the folder may not be changed.
  while (!existsSync(join(m.up, "tried"))) await new Promise((r) => setImmediate(r))
  run(["chmod", "555", join(m.dir, "Applications")])
  await until("the app comes back as it was", () => starts(m, "0.1.0") === 2, m)
  await sleep(8000)
  same("and is not restarted again", [starts(m, "0.1.0"), buildOf(m)], [2, "41"])
  run(["chmod", "755", join(m.dir, "Applications")])
  await sleep(4000)
  same("nor once it could be", [starts(m, "0.1.0"), buildOf(m)], [2, "41"])
  await quit(m)
}
{
  // Asked of this Mac itself, about the app that is in front and about one that is not.
  const m = mac()
  const asks_ = async (pid: string, ms: number) => {
    const k = spawn(join(m.app, "Contents/MacOS/stand"), ["--marrow-update", "quiet", pid, "", String(ms)], { env: { ...process.env, HOME: m.home }, stdio: ["ignore", "pipe", "ignore"] })
    let out = ""
    k.stdout.on("data", (d) => { out += d })
    await sleep(5000)
    k.kill("SIGKILL")
    return out
  }
  const front = /(?:"pid"=|pid = )(\d+)/.exec(run(["lsappinfo", "info", "-only", "pid", run(["lsappinfo", "front"]).trim()]))?.[1]
  const idle = Number(/"HIDIdleTime" = (\d+)/.exec(run(["ioreg", "-r", "-c", "IOHIDSystem", "-d", "1", "-k", "HIDIdleTime"]))![1]) / 1e6
  holds("an app that is not in front is unused after a while", (await asks_(String(process.pid), 1000)).includes("quiet"))
  if (front) same("one in front is not, as long as somebody was there", await asks_(front, Math.ceil(idle) + 60000), "")
}

// ---- Where an app cannot update itself

const cannot = async (what: string, words: string, m: Mac) => { open(m); tell(m, "check"); await says(m, words, what + ": it says why"); await quit(m); same(what + ": nothing was asked of the network", asks, []) }
announce(good)
{ const m = mac(join(tmp, "dist41/Stand In.app")); sign(m.app, "-", ID); await cannot("an ad hoc build", "signed for the Mac that made it", m) }
{ const m = mac(); writeFileSync(join(m.app, "Contents/Resources/LICENCE"), "mine"); await cannot("an app that was changed", "was changed after its maker signed it", m) }
{ const m = mac(); run(["chmod", "555", join(m.dir, "Applications")]); await cannot("a person with no right to the folder", "You have no right to change the folder", m); run(["chmod", "755", join(m.dir, "Applications")]); untouched("no right", m) }
{
  const m = mac()
  const away = join(m.dir, "away")
  mkdirSync(join(m.home, "Library/Application Support", ID), { recursive: true })
  mkdirSync(away)
  writeFileSync(join(away, "mine"), "x")
  symlinkSync(away, m.up)
  await cannot("a link where its updates are kept", "cannot be written", m)
  same("and nothing goes through it", readdirSync(away), ["mine"])
}

// ---- A disk of its own: another than the home folder's, and a full one

const disk = (name: string, size: string, fs: string) => {
  const at = join(tmp, "disk-" + name)
  run(["hdiutil", "create", "-quiet", "-size", size, "-fs", fs, "-volname", "Proof " + name, join(tmp, name + ".dmg")])
  mkdirSync(at)
  run(["hdiutil", "attach", "-quiet", "-nobrowse", "-noautoopen", "-mountpoint", at, join(tmp, name + ".dmg")])
  after(() => { ran(["hdiutil", "detach", "-quiet", "-force", at]) })
  return at
}
{
  const at = disk("other", "10m", "HFS+")
  const m = mac()
  run(["cp", "-R", m.app, at])
  await cannot("an app on another disk", "Move the app to the Applications folder", { ...m, app: join(at, "Stand In.app") })
}
{
  const at = disk("full", "20m", "APFS")
  const m = mac(app1, join(at, "mac"))
  // What the stand-in says of itself is written elsewhere: it has to be heard with the disk full.
  rmSync(join(m.home, "stand"), { recursive: true })
  mkdirSync(join(tmp, "elsewhere"))
  symlinkSync(join(tmp, "elsewhere"), join(m.home, "stand"))
  const free = () => Number(run(["df", "-kP", at]).trim().split("\n")[1].split(/\s+/)[3]) * 1024
  const fill = (leave: number) => { const f = openSync(join(at, "filler"), "a"); try { while (free() > leave + 65536) writeSync(f, Buffer.alloc(65536)) } catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOSPC") throw e } closeSync(f) }
  // Room for the zip as it is asked for, and gone while it comes.
  tricks.short = (_q, res, body) => { res.writeHead(200, { "content-length": body.length }); fill(1 << 20); res.end(body) }
  open(m)
  tell(m, "check")
  await says(m, "not enough room on the disk", "a disk that fills on the way")
  same("the app is as it was", buildOf(m), "41")
  same("and half a file is not left on it", left(m), [])
  asks = []; tricks = {}
  tell(m, "dismiss")
  await sleep(300)
  writeFileSync(join(m.home, "stand/log"), "")
  rmSync(join(at, "filler"))
  fill(2 << 20)
  tell(m, "check")
  await says(m, "not enough room on the disk", "a disk already full")
  same("is found before anything is asked for", zipAsks(), [])
  // Not even the news of a release can be written.
  tell(m, "dismiss")
  await sleep(300)
  writeFileSync(join(m.home, "stand/log"), "")
  fill(-Infinity)
  tell(m, "check")
  await says(m, "not enough room on the disk", "a disk full to the last byte")
  rmSync(join(at, "filler"))
  // Room for the zip and not for what it holds.
  fill(good.zip ? served[good.zip].length + (1 << 20) : 0)
  writeFileSync(join(m.home, "stand/log"), "")
  tell(m, "check")
  await says(m, "not enough room on the disk", "a disk with room for the zip alone")
  await quit(m)
  same("nothing of the release is left", left(m), [])
  rmSync(join(at, "filler"))
  open(m)
  tell(m, "check")
  await says(m, "is ready", "with room again it is fetched")
  // Full to the last byte as it is quit: a swap that cannot be written down is not made.
  fill(-Infinity)
  await quit(m)
  same("on a full disk a quit installs nothing", [buildOf(m), readdirSync(m.up).includes("journal")], ["41", false])
  rmSync(join(at, "filler"))
  run(["codesign", "--verify", "--strict", "--deep", m.app])
  // Full to the last byte while a new build is on trial: that it fell is remembered all the same.
  announce(build({ build: "43", behaviour: "mute" }))
  writeFileSync(join(m.home, "stand/log"), "")
  open(m)
  tell(m, "check")
  await says(m, "Version 0.1.2 is ready", "a release waits on a disk that will be full")
  tell(m, "restart")
  await says(m, "0.1.2 starts", "it is on trial there")
  fill(-Infinity)
  for (const p of ran(["pgrep", "-f", m.app + "/Contents/MacOS/stand$"]).out.trim().split("\n")) ran(["kill", "-9", p])
  await says(m, "did not start well, so this one is back", "with no room at all the one before comes back")
  tell(m, "check")
  await says(m, "it is not tried again", "and what fell is remembered")
  await quit(m)
  same("the build before stands there", buildOf(m), "41")
}

server.closeAllConnections()
// ---- The same app with its releases at GitHub. gh and curl are stand-ins that keep a repository in a folder: nobody's GitHub is asked.

if (!elsewhere) {
  const hub = join(tmp, "hub"), bin = join(tmp, "hub-bin"), REPO = "some-one/stand.in"
  mkdirSync(hub)
  mkdirSync(bin)
  writeFileSync(join(bin, "gh"), `#!/usr/bin/env node
const fs = require("node:fs"), path = require("node:path")
const hub = ${JSON.stringify(hub)}, [a, b, ...rest] = process.argv.slice(2), is = (f) => fs.existsSync(path.join(hub, f))
fs.appendFileSync(path.join(hub, "asked"), process.argv.slice(2).join(" ") + "\\n")
const words = [], flag = {}
for (let i = 0; i < rest.length; i++) if (["--repo", "--json", "--jq", "--title", "--notes-file", "--target", "--dir", "--limit"].includes(rest[i])) flag[rest[i]] = rest[++i]; else if (rest[i] === "--pattern") (flag.only ??= []).push(rest[++i]); else if (rest[i].startsWith("--")) flag[rest[i]] = true; else words.push(rest[i])
const [tag, ...files] = words, at = tag && path.join(hub, tag), no = () => process.exit(1)
if (flag["--repo"] && flag["--repo"] !== ${JSON.stringify(REPO)}) no()
if (a === "auth" && is("out")) no()
if (a === "api") { if (b === "user") console.log("some-one"); else no() }
if (a === "repo") { if (words[0] === ${JSON.stringify(REPO)}) console.log("PUBLIC"); else no() }
if (a !== "release") process.exit(0)
// GitHub's own rule for a file's name.
const put = () => { for (const f of files) fs.copyFileSync(f, path.join(at, path.basename(f).replace(/[^\\w.-]/g, "."))) }
const tags = fs.readdirSync(hub).filter((f) => /^v/.test(f)).sort().reverse()
if (b === "create") { if (is(tag)) no(); fs.mkdirSync(at); put(); if (flag["--draft"]) fs.writeFileSync(at + "/.draft", "") }
if (b === "upload") { if (!is(tag) || !flag["--clobber"]) no(); put() }
if (b === "view") { if (!is(tag)) no(); console.log(is(tag + "/.draft") + " https://github.com/${REPO}/releases/tag/" + tag) }
if (b === "list") for (const t of tags) { const draft = is(t + "/.draft"); if (flag["--exclude-drafts"]) { if (!draft) console.log(t) } else console.log(t + " " + (draft ? "draft" : fs.readFileSync(hub + "/latest", "utf8") === t ? "latest" : "-") + " 2026-12-31T00:00:00Z") }
if (b === "download") { fs.mkdirSync(flag["--dir"], { recursive: true }); for (const f of flag.only) { if (!is(tag + "/" + f)) no(); fs.copyFileSync(at + "/" + f, flag["--dir"] + "/" + f) } }
if (b === "edit") { if (!flag["--latest"]) no(); fs.writeFileSync(hub + "/latest", tag) }
`, { mode: 0o755 })
  writeFileSync(join(bin, "curl"), `#!/usr/bin/env node
const fs = require("node:fs"), all = process.argv.slice(2), url = all.at(-1), to = all[all.indexOf("-o") + 1], from = "https://github.com/${REPO}/releases/latest/download/"
const at = ${JSON.stringify(hub)}, file = url.startsWith(from) && fs.existsSync(at + "/latest") && at + "/" + fs.readFileSync(at + "/latest", "utf8") + "/" + url.slice(from.length)
if (!file || !fs.existsSync(file)) process.exit(22)
fs.copyFileSync(file, to)
`, { mode: 0o755 })
  writeFileSync(join(tree, "marrow.json"), text.replace('"url": "' + base + '"', () => '"github": "' + REPO + '"'))
  const env = { PATH: bin + ":" + process.env.PATH, CI: "" }
  const hubbed = (...words: string[]) => ran(["./marrow", ...words, "--json", ...by, "--no-timestamp"], tree, env)
  const last = (r: { out: string }) => JSON.parse(r.out.trim().split("\n").at(-1)!)
  const asked = () => { const f = join(hub, "asked"), all = existsSync(f) ? read(f) : ""; rmSync(f, { force: true }); return all }
  const version = (v: string) => writeFileSync(join(tree, "package.blood"), read(join(tree, "package.blood")).replace(/(version: ")[\d.]+/, "$1" + v))
  const publish = (tag: string) => { rmSync(join(hub, tag, ".draft")); writeFileSync(join(hub, "latest"), tag) }
  const give = (build: string, v: string, ...words: string[]) => { version(v); return hubbed("release", "--build-number", build, "--dist", join(tmp, "hub" + build), ...words) }

  writeFileSync(join(hub, "out"), "")
  const out = give("61", "0.2.0")
  holds("with gh signed out nothing is built, and the way in is said", out.code === 3 && last(out).next === "gh auth login" && !existsSync(join(tmp, "hub61")), out.out)
  rmSync(join(hub, "out"))
  const other = give("61", "0.2.0", "--channel", "beta")
  holds("there is one channel at GitHub", other.code === 2 && other.out.includes("one channel"), other.out)
  const few = give("61", "0.2.0", "--rollout", "steps")
  holds("nor can a few have it there before all", few.code === 2 && few.out.includes("a few and then to more") && !existsSync(join(tmp, "hub61")), few.out)
  const unproved = ran(["./marrow", "release", ...by], tree, env)
  holds("a release Apple was not asked of is refused before it is built", unproved.code === 2 && unproved.out.includes("Apple's notary"), unproved.out)

  asked()
  const kept = give("61", "0.2.0", "--draft")
  holds("--draft signs and gives to nobody", kept.code === 0 && !asked().includes("release") && existsSync(join(tmp, "hub61", FEED + ".sig")) && last(kept).release.url === "", kept.out)
  const first = give("61", "0.2.0")
  holds("a release is made at GitHub", first.code === 0, first.out)
  const files = ["Stand-In_latest-0.2.0-61-arm64.zip", "Stand-In_latest-0.2.0-61-arm64.dmg", "SHA256SUMS.txt", FEED + ".sig", FEED]
  same("and it is told whole", last(first).release, { to: "github", version: "0.2.0", build: "61", target: "mac-arm64", isDraft: true, url: "https://github.com/" + REPO + "/releases/tag/v0.2.0", dist: join(tmp, "hub61"), files })
  same("a draft, with every file by the name it was made with", readdirSync(join(hub, "v0.2.0")).sort(), [".draft", ...files].sort())
  const said = JSON.parse(read(join(hub, "v0.2.0", FEED)))
  same("the feed names them where GitHub serves its latest", said.files.map((f: { url: string }) => f.url), files.slice(0, 2).map((f) => "https://github.com/" + REPO + "/releases/latest/download/" + f))
  same("and the app asks there", run(["plutil", "-extract", "MarrowUpdates", "raw", join(tmp, "hub61/Stand In.app/Contents/Info.plist")]).trim(), "https://github.com/" + REPO + "/releases/latest/download/")
  same("the app is given to the repository of marrow.json alone", asked().split("\n").filter((l) => l.startsWith("release")).every((l) => l.includes("--repo " + REPO)), true)
  holds("again it is the same draft", give("61", "0.2.0").code === 0 && asked().includes("release upload v0.2.0"))
  publish("v0.2.0")
  const twice = give("62", "0.2.0")
  holds("what is out is not written over", twice.code === 2 && twice.out.includes("v0.2.0 is released already") && !existsSync(join(tmp, "hub62")), twice.out)

  const alone = hubbed("rollback", "--yes", "--dist", join(tmp, "hub-back"))
  holds("there is nothing before the first to go back to", alone.code === 2 && alone.out.includes("no release before build 61"), alone.out)
  holds("a second release", give("62", "0.3.0").code === 0)
  publish("v0.3.0")
  const unasked = hubbed("rollback", "--dist", join(tmp, "hub-back"))
  same("a script has to say yes", [unasked.code, last(unasked).next, read(join(hub, "latest"))], [2, "the same command with --yes", "v0.3.0"])
  const back = hubbed("rollback", "--yes", "--dist", join(tmp, "hub-back"))
  holds("the release is taken back", back.code === 0, back.out)
  same("and it is told", last(back), { ok: true, release: { build: "62" }, serves: { version: "0.2.0", build: "61" }, isGiven: true, dist: join(tmp, "hub-back"), files: [FEED + ".sig", FEED] })
  const now = JSON.parse(read(join(hub, "v0.2.0", FEED)))
  same("the one before is the latest again, and copies of 62 go back to it", [read(join(hub, "latest")), now.build, now.withdrawn], ["v0.2.0", "61", ["62"]])
  const how = hubbed("status")
  same("status says all of that", last(how), { ok: true, app: { id: "com.example.stand-in", name: "Stand In", version: "0.3.0" }, updates: "https://github.com/" + REPO + "/releases/latest/download/", account: "some-one", releases: [["v0.3.0", false], ["v0.2.0", true]].map(([tag, isLatest]) => ({ tag, isDraft: false, isLatest, publishedAt: "2026-12-31T00:00:00Z" })), serves: [{ target: "mac-arm64", version: "0.2.0", build: "61", rollout: 100 }] })
}

// ---- And with its releases on a server of the maker's own: the host above. Nobody signs in anywhere, and gh is not asked.

if (!elsewhere) {
  const bin = join(tmp, "own-bin"), asked = join(tmp, "gh-asked")
  mkdirSync(bin)
  writeFileSync(join(bin, "gh"), "#!/bin/sh\necho \"$@\" >> '" + asked + "'\nexit 1\n", { mode: 0o755 })
  writeFileSync(join(tree, "marrow.json"), text)
  served = {}; tricks = {}
  // Not spawnSync: what answers curl is this very program.
  const own = (words: string[], more: string[] = [...by, "--no-timestamp"]) => new Promise<{ code: number; out: string }>((done) => {
    const k = spawn("./marrow", [...words, ...more], { cwd: tree, env: { ...process.env, PATH: bin + ":" + process.env.PATH, CI: "" }, stdio: ["ignore", "pipe", "pipe"] })
    let out = ""
    for (const s of [k.stdout, k.stderr]) s.on("data", (d) => { out += d })
    k.on("close", (code) => done({ code: code ?? 128, out }))
  })
  const last = (r: { out: string }) => JSON.parse(r.out.trim().split("\n").at(-1)!)
  const give = (build: string, v: string, ...words: string[]) => {
    writeFileSync(join(tree, "package.blood"), read(join(tree, "package.blood")).replace(/(version: ")[\d.]+/, "$1" + v))
    return own(["release", "--build-number", build, "--dist", join(tmp, "own" + build), ...words])
  }
  /** Puts the files a release names where they are served, in the order it names them. */
  const serve = (r: { out: string }) => { const said = last(r), { dist, files } = said.files ? said : said.release; for (const f of files) served[f] = readFileSync(join(dist, f)) }
  const app = { id: ID, name: "Stand In" }, target = "mac-arm64"
  const named = (v: string, build: string) => ["zip", "dmg"].map((e) => "Stand-In_latest-" + v + "+" + build + "-arm64." + e)

  const unproved = await own(["release"], by)
  holds("a release Apple was not asked of is refused before it is built", unproved.code === 2 && unproved.out.includes("Apple's notary") && !unproved.out.includes("blood build"), unproved.out)
  for (const [words, next] of [[["release", "61"], "marrow release"], [["status", "61"], "marrow status"]] as const) {
    const r = await own([...words, "--json"])
    same("builds have no numbers here: " + words.join(" "), [r.code, last(r).next], [2, next])
  }
  const none = await own(["status", "--json"])
  same("with nothing served status says so, and it is no failure", [none.code, last(none)], [0, { ok: true, app: { ...app, version: "0.3.0" }, updates: base, account: null, releases: [], serves: [] }])
  const kept = await give("71", "0.4.0", "--draft", "--json")
  same("--draft signs and gives to nobody", [kept.code, last(kept).release.isDraft, last(kept).release.url, last(kept).next, existsSync(join(tmp, "own71", FEED + ".sig"))], [0, true, "", "Given to nobody: marrow release gives it.", true])

  const first = await give("71", "0.4.0", "--json")
  holds("a release is made for the server", first.code === 0, first.out)
  const files = [...named("0.4.0", "71"), "SHA256SUMS.txt", FEED + ".sig", FEED]
  same("and it is told whole, the feed last", last(first).release, { to: "url", version: "0.4.0", build: "71", target, isDraft: false, url: base, dist: join(tmp, "own71"), files })
  holds("a person reads where each goes, in that order", first.out.includes("Put these where " + base + " serves them, in this order:\n" + files.map((f) => "  " + join(tmp, "own71", f) + "\n").join("") + "Installed copies find the update once the last one, the feed, is there."), first.out)
  serve(first)
  same("the feed names its files there", JSON.parse(String(served[FEED])).files.map((f: { url: string }) => f.url), named("0.4.0", "71").map((f) => base + f.replace("+", "%2B")))
  same("and the app asks there", run(["plutil", "-extract", "MarrowUpdates", "raw", join(tmp, "own71/Stand In.app/Contents/Info.plist")]).trim(), base)
  const alone = await own(["rollback", "--json", "--dist", join(tmp, "own-back")])
  same("a way back has to be told where to, since no list of releases is kept there", [alone.code, last(alone).next], [2, "marrow rollback --to <the earlier release's " + FEED + ">"])

  // A few first: what is to be served is the feed for five in a hundred, by the name of the feed.
  const second = await give("72", "0.5.0", "--rollout", "steps", "--json")
  const step = (n: number) => "latest-" + target + ".rollout-" + n + ".json"
  same("a release for a few first has each share's feed among its files", last(second).release.files, [...named("0.5.0", "72"), "SHA256SUMS.txt", ...[5, 25, 50].flatMap((n) => [step(n) + ".sig", step(n)]), FEED + ".sig", FEED])
  const shown = second.out.split("in this order:\n")[1].split("\n{")[0]
  holds("and nobody is told to serve everyone's at once", !shown.includes("  " + join(tmp, "own72", FEED)) && shown.includes("Serve " + step(5) + " as " + FEED + ", and its .sig as " + FEED + ".sig"), second.out)
  serve(second)
  served[FEED] = served[step(5)]; served[FEED + ".sig"] = served[step(5) + ".sig"]
  const few = await own(["status"])
  holds("status says how many get it", few.code === 0 && few.out.includes("updates from " + base + "\n") && few.out.includes(target + ": 0.5.0 (72), 5 in a hundred of them"), few.out)
  serve(second)

  const to = ["--to", "../../own71/" + FEED], back = (...words: string[]) => own(["rollback", ...words, "--dist", join(tmp, "own-back"), "--json"])
  const feed = served[FEED]
  served[FEED] = Buffer.from(String(feed).replace('"rollout": 100', '"rollout": 99'))
  const theirs = await back(...to)
  holds("a feed that is served there and is not the maker's is not built on", theirs.code === 2 && last(theirs).error.includes("is not signed by who signs now"), theirs.out)
  delete served[FEED]
  const silent = await back(...to)
  holds("nor one that does not come, and the way on is said", silent.code === 4 && last(silent).error.includes(base + FEED) && last(silent).next.includes("--from"), silent.out)
  served[FEED] = feed
  const taken = await back(...to)
  same("the newest is taken back, which the server itself says", [taken.code, last(taken)], [0, { ok: true, release: { build: "72" }, serves: { version: "0.4.0", build: "71" }, isGiven: false, dist: join(tmp, "own-back"), files: [FEED + ".sig", FEED] }])
  holds("what to serve is said, and what has to stay there", taken.out.includes("Serve " + FEED + " and " + FEED + ".sig, from " + join(tmp, "own-back") + ", in place of the ones there, and keep serving:\n" + named("0.4.0", "71").map((f) => "  " + base + f.replace("+", "%2B") + "\n").join("")), taken.out)
  const m = mac(join(tmp, "own72/Stand In.app"))
  serve(taken)
  const how = await own(["status", "--json"])
  same("status says all of that", last(how), { ok: true, app: { ...app, version: "0.5.0" }, updates: base, account: null, releases: [], serves: [{ target, version: "0.4.0", build: "71", rollout: 100 }] })
  open(m)
  tell(m, "check")
  await says(m, "Version 0.4.0 is back in place of this one", "and an installed copy of the one taken back goes back")
  await quit(m)
  same("which is then there", buildOf(m), "71")
  same("gh was asked for nothing", existsSync(asked), false)
}

server.close()
unlist()
same("the keychain search list is as it was", run(["security", "list-keychains"]), lists)
done("an application that updates itself")
process.exit(0)
