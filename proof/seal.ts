import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { after, done, holds, join, mkdirSync, packed, ran, read, rmSync, run, same, seal, stand, tmp, writeFileSync } from "./lib.ts"

// What ./marrow pack leaves, what marrow-seal makes of it, and what it does not take.

const app = stand()
const git = (...words: string[]) => run(["git", "-c", "user.name=proof", "-c", "user.email=proof@localhost", ...words], join(tmp, "tree"))
// A prebuilt helper that comes signed with a right of its own, which marrow.json does not give it.
writeFileSync(join(tmp, "held.plist"), '<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>com.apple.security.cs.disable-library-validation</key><true/></dict></plist>')
run(["codesign", "--force", "--sign", "-", "--entitlements", join(tmp, "held.plist"), join(app, "true")])
writeFileSync(join(tmp, "tree/.gitignore"), "steps\nmade/\ndist/\nbuild/\n")
git("init", "-q", ".")
git("add", "-A")
git("commit", "-qm", "the stand-in")
writeFileSync(join(tmp, "notes.txt"), "Faster.\nAnd \"quieter\".\n")

// ---- The pack

const to = join(tmp, "sealed")
const words = ["--channel", "beta", "--build-number", "41", "--dist", join(tmp, "dist"), "--notes", join(tmp, "notes.txt")]
const r = packed(words, app, to)
holds("the stand-in is packed", r.code === 0, r.out)
const folder = join(tmp, "dist/packed/mac-arm64")
same("the last line says where", JSON.parse(r.out.trim().split("\n").at(-1)!), { ok: true, target: "mac-arm64", folder, version: "0.1.0", build: "41", channel: "beta" })
same("and nothing else is there", readdirSync(folder).sort(), ["app.tar", "background.png", "plan.json"])
holds("the hooks that are not run are named in one line", r.out.includes("Not run: 2 hooks at after-sign, after-package."), r.out)
same("only the hooks before signing were run", read(join(app, "steps")).trim().split("\n"), ["before-build 41", "after-bundle 0.1.0"])
holds("where the symbols stay is said", r.out.includes(join(tmp, "dist/Stand In.app.dSYM")), r.out)
const plan = JSON.parse(read(join(folder, "plan.json")))
same("the plan", { ...plan, made: Object.keys(plan.made) }, {
  plan: 2, target: "mac-arm64", id: "com.example.stand-in", name: "Stand In", app: "Stand In.app", version: "0.1.0", build: "41", channel: "beta", baseUrl: "https://example.com/stand/", minOs: "15.2",
  notes: "Faster.\nAnd \"quieter\".", dmg: { background: true, width: 600, height: 400, iconSize: 80, appX: 160, appY: 200, appsX: 440, appsY: 200 },
  sign: [
    { path: "Contents/MacOS/stand-sync", identifier: "stand-sync", entitlements: { "com.apple.security.cs.allow-jit": true } },
    { path: "Contents/MacOS/stand-true", identifier: "stand-true", entitlements: {} },
    { path: ".", identifier: "com.example.stand-in", entitlements: { "com.apple.security.device.camera": true, "com.apple.security.temporary-exception.sbpl": "(allow a & b)", "com.apple.security.temporary-exception.mach-lookup.global-name": ["one", "two"] } },
  ],
  files: [], commit: git("rev-parse", "HEAD").trim(), isClean: true, made: ["system", "arch", "blood"],
})
const tar = readFileSync(join(folder, "app.tar"))
const heads: { name: string; mode: string; kind: string }[] = []
for (let at = 0; tar[at] !== 0;) {
  const text = (from: number, len: number) => tar.toString("utf8", at + from, at + from + len).replace(/\0.*$/s, "")
  same("a head is ustar's", tar.toString("latin1", at + 257, at + 265), "ustar\x0000")
  const before = text(345, 155)
  heads.push({ name: (before ? before + "/" : "") + text(0, 100), mode: text(100, 8), kind: text(156, 1) })
  at += 512 + 512 * Math.ceil(parseInt(text(124, 12), 8) / 512)
}
same("the archive holds the bundle, in the order of its names", heads.map((h) => h.name), [...heads.map((h) => h.name)].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b))))
holds("and files and folders alone, of two modes", heads.every((h) => (h.kind === "5" ? h.name.endsWith("/") && h.mode === "0000755" : h.kind === "0" && /^0000(644|755)$/.test(h.mode)) && h.name.startsWith("Stand In.app/") && !h.name.includes("._")), JSON.stringify(heads))
run(["diff", "-r", join(tmp, "dist/Stand In.app"), join(to, "Stand In.app")])
writeFileSync(join(app, "stray"), "")
holds("packed again", packed(words, app, to).code === 0)
same("a checkout with something more is not clean", JSON.parse(read(join(folder, "plan.json"))).isClean, false)
rmSync(join(app, "stray"))
holds("the same app gives the same archive", readFileSync(join(folder, "app.tar")).equals(tar))

// ---- The seal, by a maker made here

writeFileSync(join(tmp, "cnf"), "[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=Stand-in Maker\n[ext]\nbasicConstraints=critical,CA:false\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=critical,codeSigning\n")
run(["/usr/bin/openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "key", "-out", "crt", "-config", "cnf"])
run(["/usr/bin/openssl", "pkcs12", "-export", "-inkey", "key", "-in", "crt", "-out", "maker.p12", "-passout", "pass:x"])
writeFileSync(join(tmp, "password"), "x\n")
run(["chmod", "600", "maker.p12", "password"])
const by = ["--identity", join(tmp, "maker.p12"), "--password-file", join(tmp, "password"), "--no-timestamp"]
const last = (out: string) => JSON.parse(out.trim().split("\n").at(-1)!)
const step = (verb: string, files: string[], ...more: string[]) => {
  const s = seal(verb, "--in", to, "--json", ...more)
  holds(verb + " goes well", s.code === 0, s.out)
  same(verb + " says what it made", last(s.out), { ok: true, files })
}
const base = "Stand-In-0.1.0-arm64", FEED = "beta-mac-arm64"
const feeds = ["SHA256SUMS.txt", ...[".rollout-5", ".rollout-25", ".rollout-50", ""].flatMap((n) => [FEED + n + ".json", FEED + n + ".json.sig"])]
// Twice over, since a service that lost its answer asks again.
for (let i = 0; i < 2; i++) {
  step("sign", [], ...by)
  step("zip", [base + ".zip"])
  step("image", [base + ".dmg"], ...by)
  step("feeds", feeds, ...by)
}
same("out holds what was made and nothing of the work", readdirSync(join(to, "out")).sort(), [base + ".dmg", base + ".zip", ...feeds].sort())
same("nor does the folder", readdirSync(to).sort(), ["Stand In.app", "app.tar", "background.png", "out", "plan.json"])

const bundle = join(to, "Stand In.app")
run(["codesign", "--verify", "--strict", "--deep", bundle])
const entitled = (f: string) => { const x = run(["codesign", "--display", "--entitlements", "-", "--xml", f]); if (!x.includes("<plist")) return {}; writeFileSync(join(tmp, "e.plist"), x.slice(x.indexOf("<?xml"))); return JSON.parse(run(["plutil", "-convert", "json", "-o", "-", join(tmp, "e.plist")])) }
for (const s of plan.sign) {
  const f = s.path === "." ? bundle : join(bundle, s.path)
  same("the entitlements of " + s.path, entitled(f), s.entitlements)
  const said = run(["codesign", "--display", "--verbose=4", f])
  holds("signed by its name, by the maker, under the hardened runtime: " + s.path, said.includes("Identifier=" + s.identifier + "\n") && said.includes("Authority=Stand-in Maker") && /flags=.*runtime/.test(said), said)
}
holds("a program of it runs", run([join(bundle, "Contents/MacOS/stand-sync")]).includes("sync, beside "))
const zipped = join(tmp, "zipped")
run(["ditto", "-x", "-k", join(to, "out", base + ".zip"), zipped])
run(["codesign", "--verify", "--strict", "--deep", join(zipped, "Stand In.app")])
run(["diff", "-r", bundle, join(zipped, "Stand In.app")])
const dmg = join(to, "out", base + ".dmg")
run(["hdiutil", "verify", "-quiet", dmg])
run(["codesign", "--verify", "--strict", dmg])
const at = join(tmp, "image")
mkdirSync(at)
run(["hdiutil", "attach", "-nobrowse", "-readonly", "-noautoopen", "-mountpoint", at, dmg])
after(() => { ran(["hdiutil", "detach", "-quiet", at]) })
run(["diff", "-r", bundle, join(at, "Stand In.app")])
run(["codesign", "--verify", "--strict", "--deep", join(at, "Stand In.app")])
run(["cmp", join(folder, "background.png"), join(at, ".background/background.png")])
const disk = run(["df", at]).match(/^\/dev\/disk\d+/m)![0]
holds("the image's volume is sound", ran(["fsck_hfs", "-fn", disk]).out.includes("appears to be OK"))
for (const [name, rollout] of [[FEED + ".json", 100], [FEED + ".rollout-5.json", 5]] as const) {
  const f = JSON.parse(read(join(to, "out", name)))
  same("the feed " + name, [f.id, f.channel, f.version, f.build, f.min_os, f.rollout, f.notes, f.files.map((x: { url: string; size: number }) => [x.url, x.size])],
    ["com.example.stand-in", "beta", "0.1.0", "41", "15.2", rollout, "Faster.\nAnd \"quieter\".", [".zip", ".dmg"].map((e) => ["https://example.com/stand/" + base + e, statSync(join(to, "out", base + e)).size])])
}
run(["shasum", "-a", "256", "-c", "SHA256SUMS.txt"], join(to, "out"))

// ---- What is not taken: each a plan or a bundle that is not what pack left

const text = read(join(to, "plan.json"))
const refused = (what: string, says: string, verb = "sign", ...words: string[]) => {
  const s = seal(verb, "--in", to, "--json", ...(words.length ? words : by))
  holds(what + " is refused", s.code === 2 && last(s.out).ok === false && last(s.out).error.includes(says) && !s.out.includes("rcodesign sign"), s.out)
}
const changed = (what: string, says: string, change: (p: any) => void) => {
  const p = JSON.parse(text)
  change(p)
  writeFileSync(join(to, "plan.json"), JSON.stringify(p))
  refused(what, says)
  writeFileSync(join(to, "plan.json"), text)
}
changed("an unknown key", "plan.json", (p) => { p.hooks = [] })
changed("an unknown key within", "plan.json", (p) => { p.sign[0].run = "x" })
changed("a missing key", "it has no commit", (p) => { delete p.commit })
changed("another form", "it is of form 3", (p) => { p.plan = 3 })
changed("a path that leaves the bundle", "sign[0].path", (p) => { p.sign[0].path = "Contents/../../x" })
changed("a path from the top", "sign[0].path", (p) => { p.sign[0].path = "/Contents/MacOS/stand-sync" })
changed("a control character", "sign[0].path", (p) => { p.sign[0].path = "Contents/MacOS/a\nb" })
changed("a bundle elsewhere", "app: it is not the name", (p) => { p.app = "../Stand In.app" })
changed("a name that leaves", "name", (p) => { p.name = "../x"; p.app = "../x.app" })
changed("an identifier that is a path", "sign[0].identifier", (p) => { p.sign[0].identifier = "../x" })
changed("the bundle not last", "is signed once, and last", (p) => { p.sign.reverse() })
changed("an entitlement of another kind", "sign[0].entitlements", (p) => { p.sign[0].entitlements = { "com.apple.x": 1 } })
changed("a version the bundle does not have", "CFBundleShortVersionString", (p) => { p.version = "0.2.0" })
changed("a helper that is not there", "which is to be signed", (p) => { p.sign[0].path = "Contents/MacOS/nobody" })
const link = join(bundle, "Contents/Resources/link")
run(["ln", "-s", "/etc/passwd", link])
refused("a link in the bundle", "is neither a file nor a folder")
refused("a link when it is zipped", "is neither a file nor a folder", "zip", "--no-timestamp")
rmSync(link)
refused("no identity", "needs --identity", "sign", "--no-timestamp")
refused("no signature at all", "nothing is made here without a signature", "sign", "--identity", "-")
run(["chmod", "644", "password"])
refused("a password others may read", "can be read by others")
run(["chmod", "600", "password"])
same("and nothing of it is left", existsSync(join(to, ".marrow")), false)
run(["codesign", "--verify", "--strict", "--deep", bundle])

done("a build packed here and signed there")
