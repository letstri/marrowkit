import { spawn } from "node:child_process"
import { existsSync, readdirSync } from "node:fs"
import { after, archive, done, holds, installed, join, mkdirSync, ran, read, rmSync, root, run, same, tmp, writeFileSync } from "./lib.ts"

// An app that begins with marrow new, and components copied into it with marrow add: what is written, what is kept, what is asked.
//   node proof/new.ts <address of a Git repository of this tree> <its commit>

const [url, rev] = process.argv.slice(2)
if (!url || !rev) throw new Error("proof/new.ts needs a repository's address and a commit")
const { env, marrow } = installed(url, rev)
const { bytes, sum } = archive()

/** A command at a terminal, with what a person types there. */
const typed = (cwd: string, words: string[], more: Record<string, string>, ...lines: string[]) =>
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
    if left and seen.endswith(b": "): os.write(fd, (left.pop(0) + "\\n").encode()); seen = b""
sys.exit(os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1]))
`, lines.join("|"), ...words], cwd, { ...env, CI: "", ...more })

// The starter.
const made = marrow(tmp, "new", "my-notes", "--id", "com.example.mine")
holds("an app is made with nobody to ask", made.code === 0, made.out)
const app = join(tmp, "my-notes")
const at = (f: string) => read(join(app, f))
const all = readdirSync(app, { recursive: true, encoding: "utf8" }).filter((f) => /\.blood$/.test(f))
same("no place in it is left unfilled", all.filter((f) => at(f).includes("@@") || !/^(Package|namespace my_notes\b)/.test(at(f))), [])
holds("it has its name and its identifier", /name: "My notes"/.test(at("ship.blood")) && at("ship.blood").includes('id: "com.example.mine"') && at("main.blood").includes('ID: str = "com.example.mine"'))
holds("MarrowKit is at the commit marrow is of", at("package.blood").includes(rev) && at("package.lock").includes(rev))
holds("it is a repository, with a workflow", existsSync(join(app, ".git")) && existsSync(join(app, ".github/workflows/build.yml")))
run(["blood", "check"], app, env)
run(["blood", "test"], app, env)
same("a folder that is there is left alone", marrow(tmp, "new", "my-notes").code, 2)

// Components. The starter has no table yet.
const add = (...words: string[]) => ran(["./marrow", "add", ...words], app, { ...env, MARROW_TOLD: join(tmp, "told") })
const kit = () => readdirSync(join(app, "kit")).sort().map((f) => [f, at("kit/" + f)])
const list = add()
holds("with no name it lists them", list.code === 0 && /^  table {2,}Rows in columns/m.test(list.out) && /^\* button +Six kinds/m.test(list.out), list.out)
holds("what only the kit stands on is not offered", !/^. (edit|snap) /m.test(list.out), list.out)
holds("the table is new", !existsSync(join(app, "kit/table.blood")))
const added = add("dialog", "table")
holds("two are added", added.code === 0 && at("kit/table.blood").startsWith("namespace my_notes\n") && added.out.includes("https://marrowkit.com/components/table"), added.out)
run(["blood", "test"], app, env)
const before = kit()
const native = add("snap", "table")
same("whoever started it is told what was added", read(join(tmp, "told")).trim().split("\n").slice(-2).map((l) => JSON.parse(l)), [{ added: ["snap", "table"] }, { ended: "add", code: 0 }])
holds("a package of MarrowKit is added at the same commit, with what it may reach", native.code === 0 && new RegExp(`name: "snap".*${rev}.*caps: \\[\\.Fs\\]`).test(at("package.blood")), native.out)
same("a second time changes nothing", [add("dialog", "table").code, kit()], [0, before])
const none = add("dialogue")
holds("a name that is no component's gets the nearest", none.code === 2 && none.out.includes("next: marrow add dialog,"), none.out)

// A file a person changed.
const mine = at("kit/dialog.blood") + "\n// Mine.\n"
writeFileSync(join(app, "kit/dialog.blood"), mine)
const kept = add("dialog")
holds("nobody to ask: it is shown, nothing is written", kept.code === 2 && kept.out.includes("-// Mine.") && at("kit/dialog.blood") === mine, kept.out)
const beside = add("date-picker")
holds("one that only comes along is kept", beside.code === 0 && beside.out.includes("kept as you have it: kit/dialog.blood") && at("kit/dialog.blood") === mine, beside.out)
const no = typed(app, ["./marrow", "add", "dialog"], {}, "")
holds("a person who says no keeps it", no.code === 0 && no.out.includes("Write MarrowKit's over yours? (y/N)") && at("kit/dialog.blood") === mine, no.out)
const yes = typed(app, ["./marrow", "add", "dialog"], {}, "y")
holds("a yes takes MarrowKit's", yes.code === 0 && !at("kit/dialog.blood").includes("Mine"), yes.out)
writeFileSync(join(app, "kit/dialog.blood"), mine)
holds("and so does --force", add("dialog", "--force").code === 0 && !at("kit/dialog.blood").includes("Mine"))

// The kit of another MarrowKit: what nobody touched is brought to this one with whatever is asked for.
const lock = at("kit/kit.lock"), old = "namespace my_notes\n"
const was = /^\d+ kit\/table\.blood$/m.exec(lock)![0]
writeFileSync(join(app, "kit/table.blood"), old)
const older = add("table", "--force")
holds("a file is written again", older.code === 0 && at("kit/table.blood") !== old, older.out)
writeFileSync(join(app, "kit/table.blood"), at("kit/table.blood").replace("namespace", "// Older.\nnamespace"))
writeFileSync(join(app, "kit/kit.lock"), lock.replace(sum, "0".repeat(64)).replace(was, "1 kit/table.blood"))
const moved = add("slider")
holds("one that is neither theirs nor of the lock is shown", moved.code === 2 && moved.out.includes("-// Older."), moved.out)

// What is asked at the start.
const asked = typed(join(tmp, "boot"), ["blood", "run", "--", "new", "small", "--bare"], { MARROW_FROM: tmp }, "Small One", "com.example.small-one")
holds("the name and the identifier are asked for", asked.code === 0 && read(join(tmp, "small/ship.blood")).includes('name: "Small One", id: "com.example.small-one"'), asked.out)
const small = join(tmp, "small")
const menu = ran(["./marrow", "add", "menu", "suspense", "markdown"], small, env)
holds("an app with no component gets them, and the packages", menu.code === 0 && ["prim", "async", "motion", "md"].every((p) => read(join(small, "package.blood")).includes(`name: "${p}"`)), menu.out)
run(["blood", "check"], small, env)

// Where the components come from.
rmSync(join(tmp, "cache"), { recursive: true })
const served = join(tmp, "bad")
mkdirSync(served)
writeFileSync(join(served, sum + ".tar"), Buffer.concat([bytes.subarray(0, bytes.length - 1), Buffer.from("x")]))
const other = ran(["./marrow", "add"], small, { ...env, MARROW_KIT: "file://" + served })
holds("other bytes are not used, nor kept", other.code === 4 && other.out.includes("not the kit this marrow names") && readdirSync(join(tmp, "cache/marrow")).length === 0, other.out)
const host = spawn(process.execPath, ["-e", 'require("http").createServer((q, r) => { r.statusCode = 404; r.end() }).listen(0, "127.0.0.1", function () { console.log(this.address().port) })'])
after(() => host.kill())
const port = await new Promise<string>((f) => host.stdout.once("data", (d) => f(String(d).trim())))
const gone = ran(["./marrow", "add"], small, { ...env, MARROW_KIT: `http://127.0.0.1:${port}` })
holds("a commit whose kit is not served is told so", gone.code === 2 && gone.out.includes("are not served"), gone.out)
host.kill()
const down = ran(["./marrow", "add"], small, { ...env, MARROW_KIT: `http://127.0.0.1:${port}` })
holds("a host that is down is a reason to try again", down.code === 4 && down.out.includes("next: the same command again"), down.out)

// Apps that marrow never saw: no init, no ./marrow, no ship.blood. The installed marrow finds the app's folder and asks this.
const pin = /toolchain: "([^"]+)"/.exec(read(join(root, "workspace.blood")))![1]
const ui = "blood pkg add ui --allow-ffi --allow-callback=blood_ui_live_relayout_cb && blood pkg add ui.app --allow-ffi"
/** A program of blood new at `where`, with no window, on MarrowKit's Blood where no workspace says which. */
const plain = (where: string, name: string) => { run(["blood", "new", name], where, env); if (where === tmp) run(["blood", "toolchain", "use", pin], join(where, name), env); return join(where, name) }
/** The same with a window, opened by `main`. */
const windowed = (where: string, name: string, main: string) => {
  const dir = plain(where, name)
  run(["sh", "-c", ui], dir, env)
  writeFileSync(join(dir, "main.blood"), `namespace ${name}\n\n${main}`)
  return dir
}
const hello = `pub fn main() -> u8 {
    provide { ui.WindowHost } {
        ui.app.run("Hello", 480.0, 320.0, 0u64, { _state, mut v: ui.View<u64> => v.label("Hello") }, { mut _state, move _msg, mut _c => })
    }
}
`
const looped = `pub fn main() -> u8 {
    provide { ui.WindowHost } {
        let win = ui.app.Runner.open<u64, u64>()
        defer win.close()
        let times = 0u64
        while win.next(mut times, { _a, mut sh => sh.window(0u64, "Hello", 480.0, 320.0) }, draw, { mut t, move _m, mut _c => t += 1 }) {}
        0
    }
}

fn draw(_w: u64, times: u64, mut v: ui.View<u64>) { v.label("$times") }
`
const files = (dir: string) => readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => !/^\.(git|blood)\//.test(f)).sort().map((f) => [f, /\.(blood|lock)$/.test(f) ? read(join(dir, f)) : ""])

const hand = windowed(tmp, "by_hand", hello)
// Another Blood is stood in for by its answer, since Blood installs none older than itself on a machine that has it not.
const other_blood = join(tmp, "other-blood")
mkdirSync(other_blood)
writeFileSync(join(other_blood, "blood"), `#!/bin/sh\n[ "$*" != --version ] || { echo "blood 0.0.25"; exit; }\nexec '${run(["sh", "-c", "command -v blood"]).trim()}' "$@"\n`, { mode: 0o755 })
env.PATH = other_blood + ":" + process.env.PATH
const stale = marrow(hand, "add", "button")
delete env.PATH
holds("an app on another Blood is told so, and nothing is changed", stale.code === 2 && stale.out.includes(`made with Blood ${pin}, and this app runs 0.0.25`) && stale.out.includes(`next: blood toolchain use ${pin}`) && !existsSync(join(hand, "kit")), stale.out)
const first = marrow(hand, "add", "button", "dialog")
holds("an app of blood new gets components", first.code === 0 && read(join(hand, "kit/button.blood")).startsWith("namespace by_hand\n") && !existsSync(join(hand, "ship.blood")), first.out)
holds("they are of the commit marrow is of", read(join(hand, "package.lock")).includes(rev))
holds("what only a person can put in is said", first.out.includes("Once, by hand: open the window with the kit's run") && first.out.includes("App {}, draw, update)") && existsSync(join(hand, "kit/run.blood")), first.out)
run(["blood", "check"], hand, env)
const had = files(hand)
same("a second time changes nothing there", [marrow(hand, "add", "button", "dialog").code, files(hand)], [0, had])
// What a person then puts in, once: the path's own lines, around this app's window.
writeFileSync(join(hand, "main.blood"), `namespace by_hand

pub struct App {}

@derive(Eq)
pub enum Msg { Kit { e: prim.RootMsg } }

${/^impl prim\.Rooted for Msg [^]*?^}$/m.exec(read(join(root, "examples/path/3-components/app.blood")))![0]}

fn draw(_a: App, mut v: ui.View<Msg>, t: Theme, r: prim.Root) { confirm(mut v, "sure", "Sure?", r, t, ConfirmOpts {}) }

fn update(mut _a: App, move _m: Msg, mut _r: prim.Root, mut _c: ui.Cmds<Msg>) {}

pub fn main() -> u8 {
${/^ .*\brun\(.*$/m.exec(read(join(root, "examples/path/3-components/main.blood")))![0]}
}
`)
run(["blood", "build", ".", "-o", join(tmp, "by_hand.out")], hand, env)
const wired = marrow(hand, "add", "menu")
holds("with those lines in, nothing more is said", wired.code === 0 && !wired.out.includes("Once, by hand"), wired.out)

const space = join(tmp, "space")
run(["blood", "new", "space", "--workspace"], tmp, env)
mkdirSync(join(space, "apps"))
const member = windowed(join(space, "apps"), "desk", looped)
writeFileSync(join(space, "workspace.blood"), 'Workspace { members: ["apps/desk"] }\n')
run(["blood", "toolchain", "use", pin], space, env)
const second = marrow(member, "add", "button")
holds("an app of a workspace gets them", second.code === 0 && read(join(member, "kit/button.blood")).startsWith("namespace desk\n"), second.out)
run(["blood", "check"], member, env)
const drawn = files(space)
same("nor a second time in a workspace", [marrow(member, "add", "button").code, files(space)], [0, drawn])
const top = marrow(space, "add", "button")
holds("the workspace itself is no app: which are in it", top.code === 2 && top.out.includes("It holds apps/desk") && top.out.includes("next: cd apps/desk"), top.out)

const bare = plain(tmp, "no_window"), was0 = files(bare)
const refused = marrow(bare, "add", "button")
holds("a program with no window is told so, and the way to one", refused.code === 6 && refused.out.includes("no_window has no window") && refused.out.includes(ui), refused.out)
same("and is left as it was", files(bare), was0)
const flow = marrow(bare, "add", "flow")
holds("a package that needs no window is added all the same", flow.code === 0 && read(join(bare, "package.blood")).includes('name: "flow"'), flow.out)
mkdirSync(join(tmp, "nothing"))
const empty = marrow(join(tmp, "nothing"), "add", "button")
holds("a folder with no app is told so", empty.code === 2 && empty.out.includes("there is no Blood app in") && empty.out.includes("next: marrow new"), empty.out)
holds("the list is there without an app", marrow(join(tmp, "nothing"), "add").out.includes("  dialog "))

const out = marrow(tmp, "build")
holds("what needs a project says so", out.code === 2 && out.out.includes("next: marrow new <folder>"), out.out)
done("an app that begins with marrow new")
