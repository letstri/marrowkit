import { spawn } from "node:child_process"
import { after, done, forget, holds, join, mkdirSync, ran, read, root, run, same, tmp, writeFileSync } from "./lib.ts"

// Any Blood app, with nothing of MarrowKit's components: one written here on Blood's own ui is given marrow by the steps of
// marrow/README.md, and one is made by marrow new --bare. Both are released, and opened from their bundles until their window
// stands on the screen.
//   node proof/bare.ts <address of a Git repository of this tree> <its commit>

const [url, rev] = process.argv.slice(2)
if (!url || !rev) throw new Error("proof/bare.ts needs a repository's address and a commit")
const env = { BLOOD_PKG_ALLOW_LOCAL: "1" }
const readme = read(join(root, "marrow/README.md"))
const section = readme.split("## Adding it to an app\n")[1]?.split("\n## ")[0] ?? ""
const steps = [...section.matchAll(/^```text\n([^]*?)^```$/gm)].map((m) => m[1].trim().split("\n"))
same("the README's steps are two lines and two commands", steps.map((s) => s.length), [2, 2])
const pin = /toolchain: "[^"]+"/.exec(read(join(root, "workspace.blood")))![0]

// What windows a process has on the screen, by their size: no permission is asked for that.
writeFileSync(join(tmp, "windows.c"), `#include <ApplicationServices/ApplicationServices.h>
int main(int n, char **a) {
  CFArrayRef all = CGWindowListCopyWindowInfo(kCGWindowListOptionOnScreenOnly, kCGNullWindowID);
  for (CFIndex i = 0; i < CFArrayGetCount(all); i++) {
    CFDictionaryRef w = CFArrayGetValueAtIndex(all, i);
    int pid = 0, layer = 1; CGRect r;
    CFNumberGetValue(CFDictionaryGetValue(w, kCGWindowOwnerPID), kCFNumberIntType, &pid);
    CFNumberGetValue(CFDictionaryGetValue(w, kCGWindowLayer), kCFNumberIntType, &layer);
    CGRectMakeWithDictionaryRepresentation(CFDictionaryGetValue(w, kCGWindowBounds), &r);
    if (pid == atoi(a[1]) && layer == 0) printf("%.0f %.0f\\n", r.size.width, r.size.height);
  }
}
`)
run(["clang", "-framework", "ApplicationServices", "-o", "windows", "windows.c"])

/** Starts the bundle's program. macOS notes an application with a window as it starts, so that is taken back. */
async function opens(bundle: string, program: string, wide: number) {
  const app = spawn(join(bundle, "Contents/MacOS", program), [], { cwd: "/", stdio: "ignore" })
  after(() => app.kill("SIGKILL"))
  let seen = ""
  for (let i = 0; i < 100 && !seen && app.exitCode === null; i++) {
    await new Promise((f) => setTimeout(f, 100))
    seen = run([join(tmp, "windows"), String(app.pid)]).trim()
  }
  const lived = app.exitCode === null && app.signalCode === null
  const ended = new Promise((f) => app.once("exit", f))
  app.kill("SIGKILL")
  if (lived) await ended
  holds("its window stands on the screen", lived && seen.startsWith(wide + " "), "exit " + app.exitCode + ", windows: " + seen)
}

// doctor asks a keychain for the names of certificates: here it is told that there are none.
const quiet = join(tmp, "quiet")
mkdirSync(quiet)
writeFileSync(join(quiet, "security"), "#!/bin/sh\n", { mode: 0o755 })

async function released(app: string, name: string, program: string, wide: number) {
  const lock = read(join(app, "package.lock"))
  same("nothing of the kit is fetched but marrow and update", ["marrowkit", "prim", "flow", "rx", "route", "snap", "probe", "edit", "native"].filter((p) => new RegExp('name: "' + p + '"').test(lock)), [])
  holds("the lock names marrow", /name: "marrow"/.test(lock), lock)
  holds("doctor sees its window", run(["./marrow", "doctor", "--json"], app, { ...env, PATH: quiet + ":" + process.env.PATH }).trim().endsWith('{"ok": true, "kind": "window"}'))
  run(["./marrow", "release"], app, env)
  const bundle = join(app, "dist", name + ".app")
  run(["codesign", "--verify", "--strict", "--deep", bundle])
  holds("ad hoc, under the hardened runtime", /flags=.*adhoc.*runtime/.test(run(["codesign", "--display", "--verbose=4", bundle])))
  run(["shasum", "-a", "256", "-c", "SHA256SUMS.txt"], join(app, "dist"))
  holds("a zip and a disk image", /arm64\.zip/.test(read(join(app, "dist/SHA256SUMS.txt"))) && /arm64\.dmg/.test(read(join(app, "dist/SHA256SUMS.txt"))))
  await opens(bundle, program, wide)
}

// An app that exists: it knows nothing of marrow.
const app = join(tmp, "counter")
mkdirSync(app)
writeFileSync(join(app, "main.blood"), `namespace counter

@derive(Copy, Eq) pub enum Msg { More }
@derive(Copy) pub struct Count { n: u64 = 0 }
fn draw(s: Count, mut v: ui.View<Msg>) {
    v.col("page", ui.Box { gap: 8.0 }) { mut v =>
        v.label("\${s.n}")
        v.button("more", "More", Msg.More)
    }
}
fn on(mut s: Count, move msg: Msg, mut _c: ui.Cmds<Msg>) { match msg { .More => s.n += 1 } }
pub fn main() -> u8 { provide { ui.WindowHost } { ui.app.run("Counter", 360.0, 240.0, Count {}, draw, on) } }
`)
const manifest = (dep: string, grant: string) => writeFileSync(join(app, "package.blood"), `Package {
    name: "counter"
    version: "0.1.0"
    entry: "counter.main"
    ${pin}
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.app", source: .Blood, allow_ffi: true }
        ${dep}
    ]
    grants: [${grant}]
}
`)
manifest("", "")
run(["blood", "pkg", "lock"], app, env)
run(["blood", "check"], app, env)
// The README's steps, as they stand there but for the address.
const dep = steps[0][0].replace("<source>", () => 'source: .Git { url: "' + url + '", rev: "' + rev + '", path: "marrow" }')
holds("the README's line has a place for its source", dep.includes(url) && dep.includes(rev), dep)
manifest(dep, steps[0][1])
writeFileSync(join(app, "ship.blood"), 'namespace counter.ship\n\npub fn main() -> u8 { provide { std.sys.Host } { marrow.run(marrow.App { name: "Counter", id: "com.example.counter" }) } }\n')
for (const step of steps[1]) run(step.replace("myapp", "counter").split(" "), app, env)
await released(app, "Counter", "counter", 360)

// One made by marrow new --bare.
const hello = join(tmp, "hello-there")
run([join(root, "examples/tasks/marrow"), "new", hello, "--bare", "--name", "Hello There", "--kit", url, "--rev", rev], root)
holds("a name that would not stand in the source is refused", ran([join(root, "examples/tasks/marrow"), "new", join(tmp, "no"), "--bare", "--name", 'A "B"'], root).code === 2)
run(["blood", "lint"], hello, env)
await released(hello, "Hello There", "hello_there", 480)

same("Launch Services keeps nothing of them", forget(), [])
done("a Blood app with nothing of the kit")
