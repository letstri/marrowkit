import { spawn } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { after, done, elsewhere, holds, join, mkdirSync, ran, read, released, rmSync, root, run, same, stand, tmp, writeFileSync } from "./lib.ts"

// Every field of the description, read back with the system's own tools from the application it made; then
// every mistake in it, told by line, field and reason before anything is built.

const app = stand()
const dist = join(tmp, "dist")
const marrow = (...words: string[]) => ran(["./marrow", ...words, "--dist", dist], app)
const made = released(["release", "--build-number", "41", "--dist", dist], app)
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
same("resources, by name, by pattern and as a folder", files, ["./AppIcon.icns", "./LICENCE", "./now.txt", "./pictures/deep/two.txt", "./pictures/one.txt", "./steps", "./whole/art/deep/no.md", "./whole/art/deep/two.txt", "./whole/art/one.txt"])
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
same("artifact names the files, channel the feed", readdirSync(dist).filter((f) => !f.startsWith(".")).sort(), ["SHA256SUMS.txt", "Stand In.app", ...(elsewhere ? [] : ["Stand In.app.dSYM"]), ...(elsewhere ? ["Stand In.symbols"] : []), base + ".dmg", base + ".zip", "beta-mac-arm64.json"].sort())
const feed = JSON.parse(read(join(dist, "beta-mac-arm64.json")))
same("the feed", [feed.id, feed.channel, feed.version, feed.build, feed.min_os, feed.files.map((f: { url: string }) => f.url)], ["com.example.stand-in", "beta", "0.1.0", "41", "15.2", [".zip", ".dmg"].map((x) => "https://example.com/stand/Stand-In_beta-0.1.0%2B41-arm64" + x)])
same("hooks, in order, with what they are told", read(join(app, "steps")).trim().split("\n").slice(0, 4), ["before-build 41", "after-bundle 0.1.0", "after-sign", "after-package"])

// A step's own tools are their folder's: a hook is not told which Blood runs marrow.
run(["blood", "run", "stand.ship.main", "--", "package", "--build-number", "41", "--dist", dist], app, { BLOOD_TOOLCHAIN_ACTIVE: "0.0.0" })
same("a hook does not hear which Blood runs marrow", read(join(app, "steps")).trim().split("\n").findLast((l) => l.startsWith("after-package")), "after-package")

// The disk image: Finder's own reading of its window's picture finds that picture. It is found by the volume's name, and
// another run of this on the same Mac has a volume too: so this one's is named for the run.
const volume = "Stand In " + process.pid
const imaged = join(tmp, "imaged")
mkdirSync(imaged)
run(["ditto", bundle, join(imaged, volume + ".app")])
const description = read(join(app, "ship.blood"))
writeFileSync(join(app, "ship.blood"), description.replace('name: "Stand In"', () => 'name: "' + volume + '"'))
{ const r = released(["package", "--build-number", "41", "--dist", imaged], app); holds("the image is made", r.code === 0, r.out) }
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

// Made on Linux, that is all this Mac has to say of it, but for what only Linux may refuse and what it asks of the linker.
if (elsewhere) {
  run(["hdiutil", "verify", "-quiet", join(dist, base + ".dmg")])
  // The one mounted above, by where it stands: others on this Mac come and go.
  const disk = run(["df", at]).match(/^\/dev\/disk\d+/m)![0]
  const sound = ran(["fsck_hfs", "-fn", disk])
  holds("the image's volume is sound", sound.code === 0 && sound.out.includes("appears to be OK"), disk + "\n" + sound.out)
  writeFileSync(join(app, "ship.blood"), description.replace('min_macos: "15.2",', () => 'min_macos: "15.2", lto: "full",'))
  const whole = released(["build", "--build-number", "41", "--dist", dist], app)
  holds("link-time optimization is done there too", whole.code === 0 && whole.out.includes("--lto full"), whole.out)
  holds("and what it made runs", run([join(bundle, "Contents/MacOS/stand-sync")]).includes("sync, beside "))
  writeFileSync(join(app, "ship.blood"), description)
  const manifest = read(join(app, "package.blood"))
  const main = read(join(app, "main.blood"))
  writeFileSync(join(app, "package.blood"), manifest.replace("symbols: []", () => 'symbols: ["no_such_function"]'))
  writeFileSync(join(app, "main.blood"), main.replace("        live()\n", () => "        live()\n        provide { Nobody } { Nobody.asked().to_u8() }\n") + '\nextern service Nobody { fn asked() -> i32 = "no_such_function"; }\n')
  const missing = released(["build", "--dist", dist], app)
  holds("a function nobody has stops the build by its name", missing.code !== 0 && /undefined symbol: _?no_such_function/.test(missing.out) && missing.out.includes("next: if a symbol above is undefined, it is misspelt"), missing.out)
  writeFileSync(join(app, "main.blood"), main)
  writeFileSync(join(app, "package.blood"), manifest)
  const inside = (script: string) => ran(["sh", elsewhere, tmp, app, "sh", "-c", script], app)
  const bent = inside("for f in ~/.cache/marrow/macos-*/clang; do echo >> $f; done && ./marrow build --for macos --dist " + dist)
  holds("parts that were changed are thrown away and not used", bent.code !== 0 && bent.out.includes("were changed, so they were thrown away") && !bent.out.includes("blood build"), bent.out)
  const strange = inside("tar -czf /tmp/other.tar.gz ship.blood && ./marrow build --for macos --parts /tmp/other.tar.gz --dist " + dist)
  holds("an archive marrow does not know is not taken", strange.code === 2 && strange.out.includes("is not the archive of parts marrow knows"), strange.out)
  const none = inside("MARROW_PARTS= ./marrow build --for macos --dist " + dist)
  holds("with no parts it says so, with the way on", none.code === 2 && none.out.includes("are not on this machine") && none.out.includes("next: name their archive with --parts, or build on a Mac"), none.out)
  writeFileSync(join(app, "package.blood"), manifest.replace('frameworks: ["AppKit"]', () => 'frameworks: ["AppKit"], c_sources: ["true.c"]'))
  const own = released(["release", "--dist", dist], app)
  holds("an app with C of its own is refused before anything runs, with the way on", own.code === 2 && !own.out.includes("  > ") && own.out.includes("which only a Mac may compile") && own.out.includes("next: build it on a Mac"), own.out)
  done("the application made on Linux, field by field")
  process.exit(0)
}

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
// The files are looked for once the hook that may make them has run, and before anything is built.
const unbuilt = (r: { code: number; out: string }) => holds("and nothing was built", r.code === 2 && r.out.includes("MARROW_STEP=before-build") && !r.out.includes("blood build"), r.out)
early(refused("an id that is none", '"com.example.stand-in",', '"stand",', 'id: "stand" is not a bundle identifier'))
unbuilt(refused("a resource that is not there", '"LICENCE"', '"LICENSE.txt"', "resources[0].from: there is no LICENSE.txt"))
unbuilt(refused("a pattern that names nothing", '"art/**/*.txt"', '"art/**/*.jpg"', "resources[1].from: no file is named by art/**/*.jpg"))
unbuilt(refused("a helper that is no program", 'file: "true"', 'file: "LICENCE"', "helpers[1].file: LICENCE is not a program for Apple silicon"))
early(refused("a helper named as the app", '"stand-true"', '"Stand"', "helpers[1].name: Stand is the app's own program"))
early(refused("a helper's entitlement", '"com.apple.security.cs.allow-jit"', '"jit"', 'helpers[0].entitlements[0].key: "jit" is not an entitlement key'))
unbuilt(refused("an icon of another size", '"icon.png"', '"ground.png"', "icon: ground.png is 1200 by 800, not 1024 by 1024"))
unbuilt(refused("a background of another size", '"ground.png", width: 600', '"icon.png", width: 600', "dmg.background: icon.png is 1024 by 1024: the window is 600 by 400"))
rmSync(join(app, "made"), { recursive: true })
holds("config says which file is not there yet", (writeFileSync(join(app, "ship.blood"), right), marrow("config").out).includes("resource   made/now.txt (not there yet"))
writeFileSync(join(app, "ship.blood"), right.replace("marrow.Step.BeforeBuild", "marrow.Step.AfterSign"))
const unmade = marrow("build", "--build-number", "41")
holds("with no hook to make it, it is refused at once", unmade.out.includes("resources[3].from: there is no made/now.txt"), unmade.out)
early(unmade)
early(refused("an optimization there is none of", 'min_macos: "15.2",', 'lto: "fat",', 'lto: "fat" is not "thin" or "full"'))
refused("a macOS older than the program's", '"15.2"', '"10.13"', "min_macos: 10.13 is older than the")
refused("an entry that is not there", '"stand.sync.main"', '"stand.sink.main"', "helpers[0].entry: stand.sink.main does not build")
// The icon as it was drawn, size by size, and link-time optimization.
const drawn = join(app, "drawn.iconset")
run(["cp", "-R", join(tmp, "a.iconset"), drawn])
// The two smallest are drawn by hand: here, upside down.
for (const [size, name] of [["16", "16x16"], ["32", "16x16@2x"]]) run(["sips", "-f", "vertical", "-z", size, size, "icon.png", "--out", join(drawn, "icon_" + name + ".png")], app)
const dots = (f: string) => { run(["sips", "-s", "format", "bmp", f, "--out", join(tmp, "dots.bmp")]); return readFileSync(join(tmp, "dots.bmp")).subarray(-1024) }
// What is clear has no colour to compare.
const alike = (a: Buffer, b: Buffer) => a.every((x, i) => a[i | 3] < 255 || Math.abs(x - b[i]) < 3)
const iconed = (icon: string) => {
  writeFileSync(join(app, "ship.blood"), right.replace('icon: "icon.png"', 'lto: "full", icon: "' + icon + '"'))
  const r = marrow("build", "--build-number", "41")
  holds("built with " + icon, r.code === 0, r.out)
  return r
}
holds("the optimization is asked of Blood, for the program and its helper", iconed("drawn.iconset").out.split(" --release --lto full ").length === 3)
const uuid = (f: string) => /UUID: (\S+)/.exec(run(["dwarfdump", "--uuid", f]))?.[1]
holds("and the symbols kept are the program's", uuid(bundle + ".dSYM") !== undefined && uuid(bundle + ".dSYM") === uuid(join(bundle, "Contents/MacOS/stand")))
const icns = join(bundle, "Contents/Resources/AppIcon.icns")
run(["iconutil", "-c", "iconset", icns, "-o", join(tmp, "b.iconset")])
const small = dots(join(drawn, "icon_16x16.png"))
holds("each size is the one that was drawn", alike(small, dots(join(tmp, "b.iconset/icon_16x16.png"))) && !alike(small, dots(join(tmp, "a.iconset/icon_16x16.png"))))
run(["cp", icns, join(app, "drawn.icns")])
iconed("drawn.icns")
holds("an .icns is taken as it is", readFileSync(icns).equals(readFileSync(join(app, "drawn.icns"))))
rmSync(join(drawn, "icon_512x512.png"))
unbuilt(refused("an iconset that lacks a size", '"icon.png"', '"drawn.iconset"', "icon: drawn.iconset has no icon_512x512.png"))
run(["cp", join(app, "LICENCE"), join(app, "drawn.icns")])
unbuilt(refused("an .icns that is none", '"icon.png"', '"drawn.icns"', "icon: drawn.icns is not an icon file"))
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
  const ask = (...words: string[]) => ran(["./marrow", ...words, "--json", "--dist", at], app)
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
const nothing = with_ids(one, "doctor")
holds("doctor asks no keychain unless it is told to", nothing.code === 0 && nothing.out.includes("unseen   certificate") && !nothing.out.includes("A Maker") && !existsSync(join(bin, "security.asked")), nothing.out)
holds("and says how to get a certificate and a profile", nothing.out.includes("developer.apple.com/programs") && nothing.out.includes("store-credentials <name>"), nothing.out)
same("and what works today", next(nothing), "./marrow release makes it for this Mac today; for others, once the two are there: ./marrow release --profile <name>")
holds("told to, it says that there is none", with_ids("", "doctor", "--profile", "notes").out.includes("absent   certificate: there is none"))
same("with one that is named, the command", next(with_ids(one, "doctor", "--identity", "A Maker")), './marrow release --profile <name> --identity "A Maker"')
holds("a name that is none's is told", with_ids(one, "doctor", "--identity", "C Maker").out.includes("absent   certificate: none is named C Maker"))
holds("a profile that does not sign in is told", with_ids(one, "doctor", "--profile", "typo").out.includes("absent   notary: the profile typo"))
const ready = with_ids(one, "doctor", "--profile", "notes")
same("with both, the one command left", [next(ready), ready.out.includes("absent ")], ["./marrow release --profile notes", ready.out.includes("absent   gh")])
same("with several, which has to be said", next(with_ids(one + other, "doctor", "--profile", "notes")), './marrow release --profile notes --identity "<one of the names above>"')
same("and once it is", next(with_ids(one + other, "doctor", "--profile", "notes", "--identity", "B Maker")), './marrow release --profile notes --identity "B Maker"')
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
// ---- marrow ci: the workflow, written once and written again

const tree = join(tmp, "tree")
const hub = join(tree, ".github")
const flow = join(hub, "workflows/build.yml")
{
  const unpinned = marrow("ci")
  same("with no version of Blood pinned in the repository it is not written", [unpinned.code, next(unpinned), existsSync(join(app, ".github"))], [2, "blood toolchain use <version>: blood --version says yours", false])
  // The app stands in a folder of its repository, whose workspace.blood holds the pin.
  run(["git", "init", "-q", "."], tree)
  const first = marrow("ci")
  holds("ci writes where GitHub reads, at the repository's top", first.code === 0 && existsSync(flow) && !existsSync(join(app, ".github")), first.out)
  holds("for the folder the app is in", read(flow).split('        working-directory: "stand"\n').length === 3 && read(flow).includes("            stand/dist/*.zip\n"))
  holds("it says where the secrets are explained, and asks for none", first.out.includes("https://marrowkit.com/guides/github"))
  same("the installer is Blood's own, byte for byte, and marrow's line", read(join(hub, "install-blood.sh")).replace(/# marrow ci: \d+\n$/, ""), read(join(root, "install.sh")))
  for (const f of ["install-blood.sh", "give-files.sh"]) run(["sh", "-n", join(hub, f)])
  const again = marrow("ci")
  same("written again nothing changes", [again.code, again.out.match(/^as it is {2}/gm)?.length], [0, 3])

  const mine = read(flow).replace("timeout-minutes: 45", "timeout-minutes: 90")
  writeFileSync(flow, mine)
  const kept = marrow("ci")
  holds("what a person changed is kept", kept.code === 0 && kept.out.includes("kept      .github/workflows/build.yml") && read(flow) === mine, kept.out)
  // As if another version of marrow had written the one that was changed.
  const older = mine.replace(/# marrow ci: \d+\n$/, "# marrow ci: 1\n")
  writeFileSync(flow, older)
  rmSync(join(hub, "give-files.sh"))
  const stopped = marrow("ci")
  holds("where marrow's own has changed too, it says what it would take and bring", stopped.code === 2 && stopped.out.includes("\n-    timeout-minutes: 90\n+    timeout-minutes: 45\n") && (next(stopped) ?? "").includes("--force"), stopped.out)
  same("and writes nothing, not of the others either", [read(flow) === older, existsSync(join(hub, "give-files.sh"))], [true, false])
  holds("--force writes marrow's", marrow("ci", "--force").code === 0 && read(flow).includes("timeout-minutes: 45") && existsSync(join(hub, "give-files.sh")))
}

{
  // A workflow of that name which has nothing to do with marrow.
  const ours = read(flow), other = "name: tests\non: push\njobs: {}\n"
  writeFileSync(flow, other)
  const beside = marrow("ci")
  holds("a repository's own build.yml is left to it", beside.code === 0 && read(flow) === other && read(join(hub, "workflows/marrow.yml")).includes("gh workflow run marrow.yml") && beside.out.includes("gh workflow run marrow.yml"), beside.out)
  same("and marrow's is found again", marrow("ci").out.match(/^as it is {2}/gm)?.length, 3)
  rmSync(join(hub, "workflows/marrow.yml"))
  writeFileSync(flow, ours)
}

/** The shell of a job's step, as GitHub gives it to bash. */
const step = (job: string, name: string) => read(flow).split("\n  " + job + ":\n")[1].split("- name: " + name + "\n")[1].split("        run: |\n")[1].split(/\n(?: {6}- | {2}\S|\n| {6}#)/)[0].replace(/^ {10}/gm, "")
const bash = (text: string, at: string, env: Record<string, string>) => ran(["bash", "-e", "-c", text], at, env)

// ---- The version of Blood, and the order of a run

{
  const top = join(tmp, "elsewhere"), deep = join(top, "apps/notes")
  run(["mkdir", "-p", deep, join(top, ".github")])
  writeFileSync(join(top, ".github/install-blood.sh"), 'echo "$@"\n')
  const pinned = (own: string, above: string) => {
    writeFileSync(join(deep, "package.blood"), 'Package {\n    name: "notes"\n' + own + "}\n")
    writeFileSync(join(top, "workspace.blood"), above)
    return bash(step("mac", "Blood, the pinned version"), deep, { GITHUB_WORKSPACE: top, GITHUB_PATH: join(tmp, "path") })
  }
  same("the version is package.blood's", pinned('    toolchain: "1.2.3"\n', 'Workspace { members: ["apps/*"] }\n').out, "--version 1.2.3\n")
  same("a workspace's goes before it, from a folder above", pinned('    toolchain: "1.2.3"\n', 'Workspace { members: ["apps/*"], toolchain: "1.2.4" }\n').out, "--version 1.2.4\n")
  same("one in a comment is none", pinned('    toolchain: "1.2.3"\n', '// toolchain: "9.9.9"\nWorkspace { members: ["apps/*"] }\n').out, "--version 1.2.3\n")
  const none = pinned("", "")
  holds("with none it stops and says so", none.code === 1 && none.out.includes("blood toolchain use"), none.out)

  // What a run starts, in the order it does.
  const desk = join(tmp, "order")
  mkdirSync(desk)
  for (const f of ["gh", "blood", "marrow"]) writeFileSync(join(desk, f), '#!/bin/sh\necho "' + f + ' $*" >> ' + join(desk, "said") + "\n", { mode: 0o755 })
  const order = (job: string, name: string, token: string) => {
    rmSync(join(desk, "said"), { force: true })
    const r = bash(step(job, name), desk, { PATH: desk + ":" + process.env.PATH, GH_TOKEN: token, CHANNEL: "", RUNNER_TEMP: "/t" })
    holds("the step runs", r.code === 0, r.out)
    return read(join(desk, "said")).trim().split("\n")
  }
  same("the credential helper, the packages, then marrow", order("mac", "Release, ad hoc", "x"), ["gh auth setup-git", "blood pkg fetch", "marrow release --channel"])
  same("a signed run signs the feed for each share, and with no token asks gh nothing", order("mac-signed", "Release, signed and notarized", ""), ["blood pkg fetch", "marrow release --channel  --rollout steps --profile marrow-notary --keychain /t/marrow.keychain-db"])
}

// ---- The workflow's keys: its own step, as it is written, on a keychain made here

{
  const temp = join(tmp, "runner"), desk = join(tmp, "desk"), password = "a b\"c\\d'e$f*"
  for (const d of [temp, desk]) mkdirSync(d)
  // Each word a program is given stands in the list of processes: these write theirs down.
  writeFileSync(join(desk, "security"), '#!/bin/sh\necho "$@" >> "$0.words"\ncase "$1" in find-identity) echo \'  1) AB "Developer ID Application: A Maker (ABCDE12345)"\' ;; *) exec /usr/bin/security "$@" ;; esac\n', { mode: 0o755 })
  writeFileSync(join(desk, "xcrun"), '#!/bin/sh\necho "$@" >> "$0.words"\n[ -s "$RUNNER_TEMP/notary.p8" ] && [ -z "$NO_NOTARY" ]\n', { mode: 0o755 })
  writeFileSync(join(desk, "cnf"), "[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=Stand-in\n[ext]\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=critical,codeSigning\n")
  run(["/usr/bin/openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "key", "-out", "crt", "-config", "cnf"], desk)
  run(["/usr/bin/openssl", "pkcs12", "-export", "-inkey", "key", "-in", "crt", "-out", "p12", "-passout", "env:P"], desk, { P: password })
  const keychain = join(temp, "marrow.keychain-db")
  // The search list is a file of the home folder. This one is made here, and nothing is written before it is seen to be
  // the one that is read.
  const lists = run(["/usr/bin/security", "list-keychains", "-d", "user"])
  const home = { HOME: join(tmp, "home") }
  run(["mkdir", "-p", join(home.HOME, "Library/Preferences"), join(home.HOME, "Library/Keychains")])
  const listed = () => [...run(["/usr/bin/security", "list-keychains", "-d", "user"], tmp, home).matchAll(/"(.*)"/g)].map((m) => m[1])
  holds("a home of its own has a search list of its own", !listed().some((k) => lists.includes(k)))
  const theirs = join(tmp, "one there.keychain-db")
  run(["/usr/bin/security", "create-keychain", "-p", "x", theirs], tmp, home)
  after(() => { ran(["/usr/bin/security", "delete-keychain", theirs], tmp, home) })
  run(["/usr/bin/security", "list-keychains", "-d", "user", "-s", theirs], tmp, home)
  after(() => { ran(["/usr/bin/security", "delete-keychain", keychain], tmp, home) })
  const keys = (more: Record<string, string> = {}) => {
    ran(["/usr/bin/security", "delete-keychain", keychain], tmp, home)
    const r = bash(step("mac-signed", "A keychain for this run alone"), app, { ...home, PATH: desk + ":" + process.env.PATH, RUNNER_TEMP: temp, GITHUB_ENV: join(temp, "env"), MACOS_CERTIFICATE_P12: run(["base64", "-i", join(desk, "p12")]).trim(), MACOS_CERTIFICATE_PASSWORD: password, NOTARY_KEY_P8: Buffer.from("a key").toString("base64"), NOTARY_KEY_ID: "K", NOTARY_ISSUER: "I", ...more })
    same("no key is left as a file", readdirSync(temp).filter((f) => /\.p(8|12)$/.test(f)), [])
    return r
  }
  const sealed = () => { writeFileSync(join(desk, "one"), "a file\n"); return ran(["codesign", "--force", "--timestamp=none", "--identifier", "com.example.one", "--sign", "Stand-in", join(desk, "one")], desk, home) }
  holds("codesign does not find a key whose keychain is in no list", sealed().out.includes("no identity found"))
  const good = keys()
  holds("the workflow's step brings the certificate in", good.code === 0 && read(join(temp, "env")).includes("MARROW_IDENTITY=Developer ID Application: A Maker"), good.out)
  holds("with its key", run(["/usr/bin/security", "find-certificate", "-c", "Stand-in", keychain]).includes("Stand-in"))
  same("its keychain is first in the search list, and what was there is kept", listed(), [keychain, theirs])
  holds("so codesign finds the key", sealed().code === 0, sealed().out)
  const words = read(join(desk, "security.words")) + read(join(desk, "xcrun.words"))
  holds("and no password is a word of any command", !/ -[pPk] ["']?(a b|[0-9a-f]{48})/.test(words) && !/[0-9a-f]{48}/.test(words) && !words.includes("a b"), words)
  holds("a password that is not the certificate's stops it", keys({ MACOS_CERTIFICATE_PASSWORD: "another" }).code !== 0)
  holds("so does a notary that refuses", keys({ NO_NOTARY: "1" }).code !== 0)
  const lacks = keys({ NOTARY_KEY_ID: "" })
  holds("a secret that is not there is named before a keychain is made", lacks.code === 1 && lacks.out.includes("no secret NOTARY_KEY_ID") && !existsSync(keychain), lacks.out)
  keys()
  const swept = bash(step("mac-signed", "Delete the keychain, and any key a stopped run left"), app, { ...home, RUNNER_TEMP: temp })
  same("the last step takes it out of the list with the keychain", [swept.code, existsSync(keychain), listed()], [0, false, [theirs]])
  same("this Mac's own search list was never written", run(["/usr/bin/security", "list-keychains", "-d", "user"]), lists)
}

// ---- The files given to MarrowKit Cloud, by its script and to a stand-in for it on this Mac

{
  const got: { at: string; by: string | undefined; body: string }[] = []
  const host = createServer((q, a) => {
    let body = ""
    q.setEncoding("latin1").on("data", (d) => (body += d)).on("end", () => {
      const at = q.url!
      got.push({ at: q.method + " " + at, by: q.headers.authorization, body })
      const port = (host.address() as { port: number }).port
      a.end(JSON.stringify(at.startsWith("/github") ? { value: "word" } : at.endsWith("/oidc") ? { token: "pass" } : at.endsWith("/uploads") ? { url: "http://127.0.0.1:" + port + "/store/" + JSON.parse(body).name, headers: { "x-store": "1" } } : {}))
    })
  })
  await new Promise<void>((r) => host.listen(0, "127.0.0.1", r))
  const here = "http://127.0.0.1:" + (host.address() as { port: number }).port
  const files = join(tmp, "given")
  mkdirSync(files)
  for (const [f, text] of [["A.zip", "zip"], ["A.dmg", "dmg"], ["latest-mac-arm64.json", "{}"], ["latest-mac-arm64.json.sig", "sig"], ["SHA256SUMS.txt", "sums"], ["else.txt", "no"]]) writeFileSync(join(files, f), text)
  const k = spawn("sh", [join(hub, "give-files.sh"), files], { env: { ...process.env, UPLOAD: here + "/api", BUILD: "b1", ACTIONS_ID_TOKEN_REQUEST_TOKEN: "ask", ACTIONS_ID_TOKEN_REQUEST_URL: here + "/github?a=1" } })
  let said = ""
  for (const s of [k.stdout, k.stderr]) s.on("data", (d) => (said += d))
  const code = await new Promise((r) => k.on("exit", r))
  host.close()
  holds("the script gives the files", code === 0, said)
  same("it asks GitHub for a word meant for that address, and shows it there alone", [got[0].at, got[0].by, got[1].at, got[1].by, JSON.parse(got[1].body)], ["GET /github?a=1&audience=" + here, "Bearer ask", "POST /api/v1/oidc", undefined, { build: "b1", token: "word" }])
  const stored = got.filter((g) => g.at.startsWith("PUT "))
  same("the release's files and no other", stored.map((g) => g.at.slice(11)).sort(), ["A.dmg", "A.zip", "SHA256SUMS.txt", "latest-mac-arm64.json", "latest-mac-arm64.json.sig"])
  holds("the store is not given the pass", stored.every((g) => g.by === undefined && g.body.length > 0))
  same("and then it says that that was all", [got.at(-1)!.at, got.at(-1)!.by, JSON.parse(got.at(-1)!.body).files.length], ["POST /api/v1/builds/b1/complete", "Bearer pass", 5])
}

// The local way needs nobody's server: what a command may reach is Apple's notary, and GitHub for those that say so. MarrowKit's
// own address is where a page is, said and never asked. On Linux an AppImage's runtime comes from GitHub, held to its SHA-256; freedesktop.org's
// is the name of a form of file, never asked; github.com.helper is Git's own setting, in the workflow. scripts.blood is what a machine of GitHub's runs, not this tool.
const hosts = new Set(readdirSync(join(root, "marrow")).filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood") && f !== "scripts.blood").flatMap((f) => read(join(root, "marrow", f)).match(/https?:\/\/[a-z0-9.-]+/g) ?? []))
same("no address in the tool but Apple's, GitHub's and this Mac's", [...hosts].sort(), ["http://127.0.0.1", "http://timestamp.apple.com", "http://www.apple.com", "http://www.freedesktop.org", "https://account.apple.com", "https://cli.github.com", "https://developer.apple.com", "https://github.com", "https://github.com.helper", "https://marrowkit.com"])

done("the application, field by field")
