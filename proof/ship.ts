import { spawn } from "node:child_process"
import { existsSync, readdirSync } from "node:fs"
import { after, done, holds, join, mkdirSync, ran, read, rmSync, root, run, same, stand, tmp, writeFileSync } from "./lib.ts"

// Every field of the description, read back with the system's own tools from the application it made; then
// every mistake in it, told by line, field and reason before anything is built.

const app = stand()
const dist = join(tmp, "dist")
const marrow = (...words: string[]) => ran(["./marrow", ...words, "--dist", dist], app)
const made = marrow("release", "--build-number", "41")
holds("the stand-in is built", made.code === 0, made.out)

const bundle = join(dist, "Stand In.app")
const info = JSON.parse(run(["plutil", "-convert", "json", "-o", "-", join(bundle, "Contents/Info.plist")]))
same("id", info.CFBundleIdentifier, "com.example.stand-in")
same("name", [info.CFBundleName, info.CFBundleDisplayName], ["Stand In", "Stand In"])
same("the program, its version and build", [info.CFBundleExecutable, info.CFBundleShortVersionString, info.CFBundleVersion], ["stand", "0.1.0", "41"])
same("category", info.LSApplicationCategoryType, "public.app-category.utilities")
same("min_macos", info.LSMinimumSystemVersion, "15.2")
same("copyright", info.NSHumanReadableCopyright, "Copyright 2026 A & B")
same("updates", [info.MarrowUpdates, info.MarrowChannel], ["https://example.com/stand/", "beta"])
same("schemes", info.CFBundleURLTypes[0].CFBundleURLSchemes, ["stand-in"])
same("documents", [info.CFBundleDocumentTypes[0].CFBundleTypeName, info.CFBundleDocumentTypes[0].CFBundleTypeRole, info.CFBundleDocumentTypes[0].LSItemContentTypes], ["Stand", "Viewer", ["com.example.stand-in.stand"]])
same("documents' type", info.UTExportedTypeDeclarations[0].UTTypeTagSpecification["public.filename-extension"], ["stand", "std"])
same("usage", info.NSCameraUsageDescription, "To scan <a page>.")
same("the icon is every size", run(["iconutil", "-c", "iconset", join(bundle, "Contents/Resources/AppIcon.icns"), "-o", join(tmp, "a.iconset")]) || readdirSync(join(tmp, "a.iconset")).length, 10)

const files = run(["find", ".", "-type", "f"], join(bundle, "Contents/Resources")).trim().split("\n").sort()
same("resources, by name, by pattern and as a folder", files, ["./AppIcon.icns", "./LICENCE", "./pictures/deep/two.txt", "./pictures/one.txt", "./steps", "./whole/art/deep/no.md", "./whole/art/deep/two.txt", "./whole/art/one.txt"])
same("helpers stand beside the program", readdirSync(join(bundle, "Contents/MacOS")).sort(), ["stand", "stand-sync", "stand-true"])
holds("a helper built from an entry runs", run([join(bundle, "Contents/MacOS/stand-sync")]).includes("sync, beside " + bundle + "/Contents/Resources/"))
holds("the program finds its own files", run([join(bundle, "Contents/MacOS/stand"), "--where"]).includes("bundled=true"))

const entitled = (f: string) => { const x = run(["codesign", "--display", "--entitlements", "-", "--xml", f]).replace(/^Executable=.*\n/m, ""); if (!x.includes("<plist")) return {}; writeFileSync(join(tmp, "e.plist"), x.slice(x.indexOf("<?xml"))); return JSON.parse(run(["plutil", "-convert", "json", "-o", "-", join(tmp, "e.plist")])) }
same("the app's entitlements, each kind of value", entitled(bundle), { "com.apple.security.device.camera": true, "com.apple.security.temporary-exception.sbpl": "(allow a & b)", "com.apple.security.temporary-exception.mach-lookup.global-name": ["one", "two"] })
same("a helper's own", entitled(join(bundle, "Contents/MacOS/stand-sync")), { "com.apple.security.cs.allow-jit": true })
same("a helper with none", entitled(join(bundle, "Contents/MacOS/stand-true")), {})
for (const f of ["", "/Contents/MacOS/stand-sync", "/Contents/MacOS/stand-true"]) holds("signed under the hardened runtime: " + f, /flags=.*runtime/.test(run(["codesign", "--display", "--verbose=4", bundle + f])))
run(["codesign", "--verify", "--strict", "--deep", bundle])

const base = "Stand-In_beta-0.1.0+41-arm64"
same("artifact names the files, channel the feed", readdirSync(dist).filter((f) => !f.startsWith(".")).sort(), ["SHA256SUMS.txt", "Stand In.app", "Stand In.app.dSYM", base + ".dmg", base + ".zip", "beta-mac-arm64.json"])
const feed = JSON.parse(read(join(dist, "beta-mac-arm64.json")))
same("the feed", [feed.id, feed.channel, feed.version, feed.build, feed.min_os, feed.files.map((f: { url: string }) => f.url)], ["com.example.stand-in", "beta", "0.1.0", "41", "15.2", [".zip", ".dmg"].map((x) => "https://example.com/stand/Stand-In_beta-0.1.0%2B41-arm64" + x)])
same("hooks, in order, with what they are told", read(join(app, "steps")).trim().split("\n").slice(0, 4), ["before-build 41", "after-bundle 0.1.0", "after-sign", "after-package"])

// The disk image: Finder's own reading of its window's picture finds that picture. It is found by the volume's name, and
// another run of this on the same Mac has a volume too: so this one's is named for the run.
const volume = "Stand In " + process.pid
const imaged = join(tmp, "imaged")
mkdirSync(imaged)
run(["ditto", bundle, join(imaged, volume + ".app")])
const description = read(join(app, "ship.blood"))
writeFileSync(join(app, "ship.blood"), description.replace('name: "Stand In"', () => 'name: "' + volume + '"'))
run(["./marrow", "package", "--build-number", "41", "--dist", imaged], app)
writeFileSync(join(app, "ship.blood"), description)
const at = join(tmp, "image")
mkdirSync(at)
run(["hdiutil", "attach", "-nobrowse", "-readonly", "-noautoopen", "-mountpoint", at, join(imaged, readdirSync(imaged).find((f) => f.endsWith(".dmg"))!)])
after(() => { ran(["hdiutil", "detach", "-quiet", at]) })
run(["diff", "-r", bundle, join(at, volume + ".app")])
const store = join(at, ".DS_Store")
const plist = (kind: string) => {
  const b = run(["xxd", "-p", store]).replace(/\s/g, "")
  const i = b.indexOf(Buffer.from(kind + "blob").toString("hex")) + 16
  const f = join(tmp, kind + ".plist")
  writeFileSync(f, Buffer.from(b.slice(i + 8, i + 8 + 2 * parseInt(b.slice(i, i + 8), 16)), "hex"))
  return f
}
holds("the window's size", run(["plutil", "-extract", "WindowBounds", "raw", plist("bwsp")]).includes("{600, 400}"))
same("the icons' size", Number(run(["plutil", "-extract", "iconSize", "raw", plist("icvp")])), 80)
writeFileSync(join(tmp, "alias.m"), '#import <Foundation/Foundation.h>\nint main(int c, char **v) { NSDictionary *p = [NSDictionary dictionaryWithContentsOfFile:@(v[1])]; NSData *a = p[@"backgroundImageAlias"];\n#pragma clang diagnostic ignored "-Wdeprecated-declarations"\nNSData *b = CFBridgingRelease(CFURLCreateBookmarkDataFromAliasRecord(NULL, (__bridge CFDataRef)a)); BOOL old = NO; NSError *e = nil;\nNSURL *u = b ? [NSURL URLByResolvingBookmarkData:b options:NSURLBookmarkResolutionWithoutUI | NSURLBookmarkResolutionWithoutMounting relativeToURL:nil bookmarkDataIsStale:&old error:&e] : nil; printf("%s\\n", u ? u.path.UTF8String : e.description.UTF8String ?: "no bookmark"); return u ? 0 : 1; }\n')
run(["clang", "-fobjc-arc", "-framework", "Foundation", "-o", join(tmp, "alias"), join(tmp, "alias.m")])
const found = run([join(tmp, "alias"), plist("icvp")]).trim()
same("the window's picture is found by its alias", found, join(at, ".background/background.png"))
same("the picture is as large as the window, at twice the dots", run(["sips", "-g", "pixelWidth", "-g", "dpiWidth", found]).match(/: (\d+)/g), [": 1200", ": 144"])

// Mistakes. Each is a change to a description that was right.
const right = read(join(app, "ship.blood"))
function refused(what: string, from: string, to: string, says: string, ...words: string[]) {
  holds("the change is made: " + what, right.split(from).length === 2)
  writeFileSync(join(app, "ship.blood"), right.replace(from, () => to))
  const line = right.slice(0, right.indexOf(from)).split("\n").length
  const r = marrow("build", "--build-number", "41", ...words)
  holds(what + " is told by its line", r.code !== 0 && r.out.includes("ship.blood:" + line + ": " + says), r.out)
  return r
}
const early = (r: { code: number; out: string }) => holds("and nothing ran", r.code === 2 && !r.out.includes("  > "), r.out)
early(refused("an id that is none", '"com.example.stand-in",', '"stand",', 'id: "stand" is not a bundle identifier'))
early(refused("a resource that is not there", '"LICENCE"', '"LICENSE.txt"', "resources[0].from: there is no LICENSE.txt"))
early(refused("a pattern that names nothing", '"art/**/*.txt"', '"art/**/*.jpg"', "resources[1].from: no file is named by art/**/*.jpg"))
early(refused("a helper that is no program", 'file: "true"', 'file: "LICENCE"', "helpers[1].file: LICENCE is not a program for Apple silicon"))
early(refused("a helper named as the app", '"stand-true"', '"Stand"', "helpers[1].name: Stand is the app's own program"))
early(refused("a helper's entitlement", '"com.apple.security.cs.allow-jit"', '"jit"', 'helpers[0].entitlements[0].key: "jit" is not an entitlement key'))
early(refused("an icon of another size", '"icon.png"', '"ground.png"', "icon: ground.png is 1200 by 800, not 1024 by 1024"))
early(refused("a background of another size", '"ground.png", width: 600', '"icon.png", width: 600', "dmg.background: icon.png is 1024 by 1024: the window is 600 by 400"))
refused("a macOS older than the program's", '"15.2"', '"10.13"', "min_macos: 10.13 is older than the")
refused("an entry that is not there", '"stand.sync.main"', '"stand.sink.main"', "helpers[0].entry: stand.sink.main does not build")
const typo = (() => { writeFileSync(join(app, "ship.blood"), right.replace("copyright:", "copyrite:")); return marrow("build") })()
holds("a misspelt field is refused by the compiler at its line", typo.code !== 0 && /ship\.blood:\d+/.test(typo.out) && typo.out.includes("copyrite"), typo.out)
writeFileSync(join(app, "ship.blood"), right.replace('cp steps', () => 'ln -s /etc/hosts \\"$$MARROW_APP/Contents/Resources/link\\"; cp steps'))
const linked = marrow("build", "--build-number", "41")
holds("a link in the bundle is refused", linked.code === 1 && linked.out.includes("the bundle holds links"), linked.out)
writeFileSync(join(app, "ship.blood"), right)
holds("a build number that is none", marrow("build", "--build-number", "1.2").code === 2)
for (const words of [["--channel", "--json"], ["--channel", "--no-timestamp"], ["--channel"], ["--notes", "--rollout", "5"]]) {
  const r = ran(["./marrow", "config", ...words], app)
  holds("a flag is never read as another's value: " + words.join(" "), r.code === 2 && r.out.includes(words[0] + " needs a value"), r.out)
}
holds("an empty channel is the description's", ran(["./marrow", "config", "--channel", ""], app).out.includes("beta-mac-arm64.json"))
holds("a channel does not begin with a hyphen", ran(["./marrow", "config", "--channel", "-beta"], app).out.includes('channel: "-beta" is not a channel\'s name'))

// ---- A project with no window: said before anything is built, and by the built program where the manifest cannot tell

{
  const manifest = read(join(app, "package.blood"))
  const link = 'macos: Link { frameworks: ["AppKit"] }'
  holds("the stand-in's manifest links AppKit in one place", manifest.split(link).length === 2)
  const last = (r: { out: string }) => JSON.parse(r.out.trim().split("\n").at(-1)!)
  const none = "This project has no window (it does not use ui.app). marrow makes apps with a window for now."
  const at = join(tmp, "windowless")
  // doctor asks a keychain for the names of certificates: here it is told that there are none.
  const quiet = join(tmp, "quiet")
  mkdirSync(quiet)
  writeFileSync(join(quiet, "security"), "#!/bin/sh\n", { mode: 0o755 })
  const ask = (...words: string[]) => ran(["./marrow", ...words, "--json", "--dist", at], app, { PATH: quiet + ":" + process.env.PATH })
  const seen = ask("doctor")
  same("one with code of its own is unknown, and goes on", [seen.code, last(seen)], [0, { ok: true, kind: "unknown" }])

  writeFileSync(join(app, "package.blood"), manifest.replace(/ *\/\/ Stands in.*\n.*ffi: .*\n/, "    // It does not use ui.app.\n"))
  holds("a program of nothing but Blood", !read(join(app, "package.blood")).includes("ffi:"))
  for (const verb of ["doctor", "build", "release"]) {
    const r = ask(verb)
    same(verb + " says that it has no window", [r.code, last(r)], [6, { ok: false, code: 6, error: none, next: "", cause: "noWindow", kind: "none" }])
    holds("and has run nothing", !r.out.includes("  > ") && !existsSync(at), r.out)
  }
  holds("a person reads the same", marrow("release").out.includes("marrow: " + none))

  writeFileSync(join(app, "package.blood"), manifest.replace(link, "macos: Link {}"))
  same("one that may have a window is asked nothing yet", last(ask("doctor")).kind, "unknown")
  const built = ask("release", "--build-number", "41")
  same("the built program tells", [built.code, last(built).cause, last(built).kind, last(built).error], [6, "noWindow", "none", "This project has no window (its program does not link AppKit). marrow makes apps with a window for now."])
  same("and nothing is made of it", readdirSync(at).filter((f) => f !== ".marrow"), [])
  writeFileSync(join(app, "package.blood"), manifest)
}

// ---- ./marrow: what another program may count on

const script = join(app, "marrow")
same("its first lines say what it is", read(script).split("\n").slice(0, 2).map((l) => l.slice(0, 11)), ["#!/bin/sh", "# marrow 1:"])
const bare = { PATH: "/usr/bin:/bin" }
const asked = ran([script, "--about", "--json"], "/", bare)
const about = JSON.parse(asked.out)
same("it says its version and program, with no Blood and no build", [asked.code, about.marrow, about.version, about.program], [0, 1, "0.1.0", "stand"])
same("and every command help lists", about.commands.map((c: { name: string }) => c.name), [...marrow("help").out.matchAll(/^  marrow (\w+)/gm)].map((m) => m[1]))
holds("with what each does", about.commands.every((c: { args: string; does: string }) => typeof c.args === "string" && c.does.length > 5))
const none = ran([script, "release"], "/", bare)
holds("with no Blood it says how to get it", none.code === 2 && none.out.includes("next: "), none.out)
same("it is found from any folder, and a command there is none of is refused", ran([script, "nonsense"], "/").code, 2)
same("dev ends as the program ends", ran([script, "dev", "--", "--seven"], "/").code, 7)
same("dev has the terminal", ran(["sh", "-c", "script -q /dev/null \"$0\" dev -- --terminal < /dev/null", script], "/").code, 0)
holds("and without one has none", ran([script, "dev", "--", "--terminal"], "/").code !== 0)
// SIGTERM to ./marrow alone; what a terminal sends goes to all of its group.
for (const signal of ["SIGTERM", "SIGINT", "SIGHUP"] as const) {
  const k = spawn(script, ["dev", "--", "--wait"], { stdio: ["ignore", "pipe", "ignore"], detached: true })
  await new Promise((r) => k.stdout.once("data", r))
  const ended = new Promise<unknown>((r) => k.on("exit", (code, by) => r(by ?? code)))
  const kid = run(["pgrep", "-P", String(k.pid)]).trim()
  if (signal === "SIGTERM") k.kill(signal); else process.kill(-k.pid!, signal)
  const how = await ended
  holds(signal + " ends it, and how is told", how === signal || how === 128 + { SIGTERM: 15, SIGINT: 2, SIGHUP: 1 }[signal], how)
  for (let i = 0; i < 40 && ran(["kill", "-0", kid]).code === 0; i++) await new Promise((r) => setTimeout(r, 50))
  holds("and the program with it", ran(["kill", "-0", kid]).code !== 0)
}
writeFileSync(script, read(script).replace("# marrow 1:", "# marrow 0:"), { mode: 0o755 })
holds("an old ./marrow is told", marrow("config").out.includes("./marrow launcher makes it again"))
marrow("launcher")
holds("and written again", read(script).includes("# marrow 1:") && !marrow("config").out.includes("makes it again"))

// ---- From nothing to an app for other people, all on this Mac. What macOS says of certificates and Apple's
// notary of a profile is said by stand-ins: this Mac's own keychain is never asked.

const bin = join(tmp, "bin")
mkdirSync(bin)
writeFileSync(join(bin, "security"), '#!/bin/sh\necho "$@" > "$0.asked"\ncat "$0.says"\n', { mode: 0o755 })
writeFileSync(join(bin, "xcrun"), '#!/bin/sh\ncase "$*" in "--find "*) echo /x ;; "notarytool history --keychain-profile notes") ;; *) exit 1 ;; esac\n', { mode: 0o755 })
const one = '  1) 0123456789ABCDEF0123456789ABCDEF01234567 "Developer ID Application: A Maker (ABCDE12345)"\n'
const other = '  2) 1123456789ABCDEF0123456789ABCDEF01234567 "Developer ID Application: B Maker (BBCDE12345)"\n'
const with_ids = (ids: string, ...words: string[]) => { writeFileSync(join(bin, "security.says"), '  9) 9123456789ABCDEF0123456789ABCDEF01234567 "Apple Development: me (X)"\n' + ids + "     1 valid identities found\n"); return ran(["./marrow", ...words], app, { PATH: bin + ":" + process.env.PATH, MARROW_IDENTITY: "" }) }
const next = (r: { out: string }) => /^next: (.*)$/m.exec(r.out)?.[1]
const nothing = with_ids("", "doctor")
holds("doctor with no certificate says how to get one, and a profile", nothing.code === 0 && nothing.out.includes("absent   certificate") && nothing.out.includes("developer.apple.com/programs") && nothing.out.includes("store-credentials <name>"), nothing.out)
same("and what works today", next(nothing), "./marrow release makes it for this Mac today; for others, once the two are there: ./marrow release --profile <name>")
same("with one, the command", next(with_ids(one, "doctor")), "./marrow release --profile <name>")
holds("a profile that does not sign in is told", with_ids(one, "doctor", "--profile", "typo").out.includes("absent   notary: the profile typo"))
const ready = with_ids(one, "doctor", "--profile", "notes")
same("with both, the one command left", [next(ready), ready.out.includes("absent ")], ["./marrow release --profile notes", ready.out.includes("absent   gh")])
same("with several, which has to be said", next(with_ids(one + other, "doctor", "--profile", "notes")), './marrow release --profile notes --identity "<one of the names above>"')
holds("the one Developer ID is taken by itself", with_ids(one, "config", "--profile", "notes").out.includes("signs as   Developer ID Application: A Maker (ABCDE12345)"))
same("it is looked for where --keychain says", (with_ids(one, "config", "--profile", "notes", "--keychain", "/k"), read(join(bin, "security.asked")).trim()), "find-identity -v -p codesigning /k")
const several = with_ids(one + other, "config", "--profile", "notes")
holds("of several none is guessed", several.code === 2 && several.out.includes("A Maker") && several.out.includes("B Maker"), several.out)
holds("with none it is refused before anything is built", with_ids("", "release", "--profile", "notes").code === 2)
rmSync(join(bin, "security.asked"))
holds("without a profile a release is ad hoc, and no certificate is looked for", with_ids(one, "config").out.includes("signs as   -") && !existsSync(join(bin, "security.asked")))
const gh = (says: string) => { writeFileSync(join(bin, "gh"), '#!/bin/sh\necho "$@" > "$0.asked"\n' + says + "\n", { mode: 0o755 }); return ran(["./marrow", "publish", "--build-number", "41", "--dist", dist], app, { PATH: bin + ":" + process.env.PATH }) }
marrow("release", "--build-number", "41")
const draft = gh("echo https://github.com/x")
holds("publish makes a draft", draft.code === 0 && read(join(bin, "gh.asked")).startsWith("release create v0.1.0 --draft "), draft.out)
same("not signed in and not reached are told apart", [gh("echo 'try gh auth login' >&2; exit 1").code, gh("echo 'could not resolve host' >&2; exit 1").code, gh("echo no >&2; exit 1").code], [3, 4, 1])
// ---- The workflow's keys: its own step, as it is written, on a keychain made here

{
  marrow("ci")
  const step = read(join(app, ".github/workflows/build.yml")).split("- name: A keychain for this run alone\n")[1].split("        run: |\n")[1].split("\n      - ")[0].replace(/^ {10}/gm, "")
  const temp = join(tmp, "runner"), desk = join(tmp, "desk"), password = "a b\"c\\d'e$f*"
  for (const d of [temp, desk]) mkdirSync(d)
  // Each word a program is given stands in the list of processes: these write theirs down.
  writeFileSync(join(desk, "security"), '#!/bin/sh\necho "$@" >> "$0.words"\ncase "$1" in find-identity) echo \'  1) AB "Developer ID Application: A Maker (ABCDE12345)"\' ;; *) exec /usr/bin/security "$@" ;; esac\n', { mode: 0o755 })
  writeFileSync(join(desk, "xcrun"), '#!/bin/sh\necho "$@" >> "$0.words"\n[ -s "$RUNNER_TEMP/notary.p8" ] && [ -z "$NO_NOTARY" ]\n', { mode: 0o755 })
  writeFileSync(join(desk, "cnf"), "[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=Stand-in\n[ext]\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=critical,codeSigning\n")
  run(["/usr/bin/openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "key", "-out", "crt", "-config", "cnf"], desk)
  run(["/usr/bin/openssl", "pkcs12", "-export", "-inkey", "key", "-in", "crt", "-out", "p12", "-passout", "env:P"], desk, { P: password })
  const keychain = join(temp, "marrow.keychain-db")
  after(() => { ran(["/usr/bin/security", "delete-keychain", keychain]) })
  const keys = (more: Record<string, string> = {}) => {
    ran(["/usr/bin/security", "delete-keychain", keychain])
    const r = ran(["bash", "-e", "-c", step], app, { PATH: desk + ":" + process.env.PATH, RUNNER_TEMP: temp, GITHUB_ENV: join(temp, "env"), CERTIFICATE: run(["base64", "-i", join(desk, "p12")]).trim(), CERTIFICATE_PASSWORD: password, NOTARY_KEY: Buffer.from("a key").toString("base64"), NOTARY_KEY_ID: "K", NOTARY_ISSUER: "I", ...more })
    same("no key is left as a file", readdirSync(temp).filter((f) => /\.p(8|12)$/.test(f)), [])
    return r
  }
  const good = keys()
  holds("the workflow's step brings the certificate in", good.code === 0 && read(join(temp, "env")).includes("MARROW_IDENTITY=Developer ID Application: A Maker"), good.out)
  holds("with its key", run(["/usr/bin/security", "find-certificate", "-c", "Stand-in", keychain]).includes("Stand-in"))
  const words = read(join(desk, "security.words")) + read(join(desk, "xcrun.words"))
  holds("and no password is a word of any command", !/ -[pPk] ["']?(a b|[0-9a-f]{48})/.test(words) && !/[0-9a-f]{48}/.test(words) && !words.includes("a b"), words)
  holds("a password that is not the certificate's stops it", keys({ CERTIFICATE_PASSWORD: "another" }).code !== 0)
  holds("so does a notary that refuses", keys({ NO_NOTARY: "1" }).code !== 0)
}

// The local way needs nobody's server: what a command may reach is Apple's notary, and GitHub for those that say so.
const hosts = new Set(readdirSync(join(root, "marrow")).filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood")).flatMap((f) => read(join(root, "marrow", f)).match(/https?:\/\/[a-z0-9.-]+/g) ?? []))
same("no address in the tool but Apple's, GitHub's and this Mac's", [...hosts].sort(), ["http://127.0.0.1", "http://www.apple.com", "https://account.apple.com", "https://cli.github.com", "https://developer.apple.com"])

done("the application, field by field")