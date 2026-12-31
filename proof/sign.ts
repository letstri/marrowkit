import { spawn } from "node:child_process"
import { existsSync, readdirSync } from "node:fs"
import { done, holds, join, mkdirSync, ran, read, rmSync, run, same, stand, tmp, writeFileSync } from "./lib.ts"

// marrow build with the APPLE_* variables: a certificate made here, brought into a keychain of the run that is gone however the run
// ends. This Mac's own keychains and their list are read before, while it signs and after. What Apple says is said by stand-ins.

const app = stand(), dist = join(tmp, "dist"), desk = join(tmp, "desk"), mine = join(tmp, "runs")
const NAME = "Developer ID Application: Stand-in (ABCDE12345)", password = "a b\"c\\d'e$f*", secret = "abcd-efgh \"$x"
for (const d of [desk, mine]) mkdirSync(d)
const tool = (name: string, text: string) => writeFileSync(join(desk, name), "#!/bin/sh\n" + text, { mode: 0o755 })
// Each word a program is given stands in the list of processes: these write theirs down.
const words = join(desk, "words"), lists = join(desk, "lists")
const list = () => run(["/usr/bin/security", "list-keychains", "-d", "user"])
const before = list()
tool("security", `echo "security $*" >> ${words}
if [ "$1" = -i ]; then exec /usr/bin/security -i; fi
if [ "$1" = find-identity ]; then
  for k; do :; done
  case $k in *marrow.keychain-db) /usr/bin/security find-certificate -c "Developer ID" "$k" > /dev/null 2>&1 && echo '  1) AB "${NAME}"' ;; *) echo '  0 valid identities found' ;; esac
  exit 0
fi
exec /usr/bin/security "$@"
`)
// Apple's clock is not asked: the stand-in's signature goes without.
tool("codesign", `echo "codesign $*" >> ${words}
HOME='${process.env.HOME}' /usr/bin/security list-keychains -d user > ${lists}
[ -z "$SLOW" ] || { : > ${desk}/slow; sleep 60; }
[ "$1" = --force ] || exec /usr/bin/codesign "$@"
n=$#
while [ $n -gt 0 ]; do case $1 in --timestamp) set -- "$@" --timestamp=none ;; *) set -- "$@" "$1" ;; esac; shift; n=$((n - 1)); done
exec /usr/bin/codesign "$@"
`)
tool("spctl", "")
tool("xcrun", `echo "xcrun $*" >> ${words}
case "$2" in
  store-credentials)
    [ -z "$NO_NOTARY" ] || exit 1
    case "$*" in *--apple-id*) printf 'App-specific password for you: '; stty -echo; IFS= read -r said; echo; [ "$said" = "$WANTED" ] ;; *) grep -q PRIVATE "$5" ;; esac ;;
  submit) echo "  status: Accepted" ;;
esac
`)
const cert = (name: string, cn: string) => {
  writeFileSync(join(desk, "cnf"), "[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=" + cn + "\n[ext]\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=critical,codeSigning\n")
  run(["/usr/bin/openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "key", "-out", "crt", "-config", "cnf"], desk)
  run(["/usr/bin/openssl", "pkcs12", "-export", "-inkey", "key", "-in", "crt", "-out", name, "-passout", "env:P"], desk, { P: password })
  return join(desk, name)
}
const p12 = cert("maker.p12", NAME), pem = "-----BEGIN PRIVATE KEY-----\nMAMC\n-----END PRIVATE KEY-----\n"
writeFileSync(join(desk, "key.p8"), pem)
const base64 = (f: string) => run(["base64", "-i", f]).trim()
const own = { PATH: desk + ":" + process.env.PATH, TMPDIR: mine, APPLE_SIGNING_IDENTITY: "", WANTED: secret, SLOW: "", NO_NOTARY: "" }
const signs = { APPLE_CERTIFICATE: p12, APPLE_CERTIFICATE_PASSWORD: password }
const key = { APPLE_API_KEY: join(desk, "key.p8"), APPLE_API_KEY_ID: "KEYID", APPLE_API_ISSUER: "ISSUER" }
const marrow = (env: Record<string, string>, ...w: string[]) => {
  rmSync(words, { force: true })
  const r = ran(["./marrow", ...w, "--dist", dist], app, { ...own, ...env })
  same("nothing of the run is left: " + w[0], readdirSync(mine).filter((f) => f.startsWith("marrow-sign")), [])
  same("and the list of keychains is this Mac's", list(), before)
  const said = existsSync(words) ? read(words) : ""
  for (const s of [password, "a b", secret, "abcd-efgh"]) holds("no password is a word of a command, or said", !said.includes(s) && !r.out.includes(s), said + r.out)
  holds("nor the password of the keychain", !/\b[0-9a-f]{48}\b/.test(said + r.out), said + r.out)
  return { ...r, said }
}
const signer = () => /^Authority=(.*)$/m.exec(run(["codesign", "--display", "--verbose=4", join(dist, "Stand In.app")]))?.[1]

const told = join(tmp, "told")
const whole = marrow({ ...signs, ...key, MARROW_TOLD: told }, "build", "--channel", "beta")
holds("with a certificate and a key the whole is made", whole.code === 0 && whole.out.includes("Signed as " + NAME + ", notarized and stapled"), whole.out)
same("whoever started it is told what came of it", read(told).trim().split("\n").map((l) => JSON.parse(l)), [{ built: "mac-arm64", signed: "variables", notarized: true }, { ended: "build", code: 0 }])
same("signed with that certificate", signer(), NAME)
same("the app and the image went to Apple", whole.said.match(/notarytool submit \S+/g)?.length, 2)
same("while it signed the list was this Mac's too", read(lists), before)
holds("the feed is signed by it", existsSync(join(dist, "beta-mac-arm64.json.sig")))
holds("a hook is told no secret", !read(join(app, "steps")).includes("a secret"), read(join(app, "steps")))

const text = marrow({ APPLE_CERTIFICATE: base64(p12), APPLE_CERTIFICATE_PASSWORD: password }, "seal")
holds("the certificate is good as base64", text.code === 0 && signer() === NAME, text.out)
for (const [what, value] of [["as its text", pem], ["as base64", Buffer.from(pem).toString("base64")]]) holds("the key is good " + what, marrow({ ...key, APPLE_API_KEY: value }, "notarize").code === 0)
const id = marrow({ APPLE_ID: "you@localhost", APPLE_APP_SPECIFIC_PASSWORD: secret, APPLE_TEAM_ID: "ABCDE12345" }, "notarize")
holds("so is an Apple ID, its password typed to notarytool and in no command", id.code === 0, id.out)
const alone = marrow(signs, "package")
holds("signed with nothing to ask Apple with, it says so and is done", alone.code === 0 && alone.out.includes("not notarized: macOS still refuses it"), alone.out)

const refused = (what: string, env: Record<string, string>, says: string, verb = "seal") => {
  const r = marrow(env, verb)
  holds(what, r.code === 2 && r.out.includes("marrow: ") && r.out.includes(says) && !r.said.includes("codesign --force"), r.out)
}
refused("half a certificate", { APPLE_CERTIFICATE: p12 }, "APPLE_CERTIFICATE needs APPLE_CERTIFICATE_PASSWORD too", "build")
refused("half a key", { ...signs, ...key, APPLE_API_ISSUER: "" }, "needs APPLE_API_ISSUER too", "build")
refused("half an Apple ID", { ...signs, APPLE_ID: "you@localhost" }, "needs APPLE_APP_SPECIFIC_PASSWORD and APPLE_TEAM_ID too", "build")
refused("another password", { ...signs, APPLE_CERTIFICATE_PASSWORD: "another" }, "did not open with APPLE_CERTIFICATE_PASSWORD")
refused("what is no certificate", { ...signs, APPLE_CERTIFICATE: "!!" }, "neither a file nor the base64 of one")
refused("a file that is not there", { ...signs, APPLE_CERTIFICATE: "/none/maker.p12" }, "a file that is not there")
refused("another name than the certificate's", { ...signs, APPLE_SIGNING_IDENTITY: "B Maker" }, "named B Maker")
refused("a certificate that is no Developer ID", { ...signs, APPLE_CERTIFICATE: cert("other.p12", "Someone") }, "holds no Developer ID Application")
refused("a key that Apple does not take", { ...signs, ...key, NO_NOTARY: "1" }, "Apple did not take APPLE_API_KEY", "build")
holds("--ad-hoc reads none of it", marrow({ APPLE_CERTIFICATE: p12 }, "seal", "--ad-hoc").code === 0 && signer() === undefined)

// A certificate where others would get it with the source.
run(["git", "init", "-q", "."], join(tmp, "tree"))
run(["cp", p12, join(app, "maker.p12")])
refused("one in the repository", { ...signs, APPLE_CERTIFICATE: "maker.p12" }, ".gitignore does not name it")
writeFileSync(join(app, ".gitignore"), "*.p12\n")
holds("one that git ignores is taken", marrow({ ...signs, APPLE_CERTIFICATE: "maker.p12" }, "seal").code === 0)
run(["git", "add", "-f", "maker.p12"], app)
refused("one that git keeps", { ...signs, APPLE_CERTIFICATE: "maker.p12" }, "a file git keeps")

// Ended from outside, in the middle of a signature.
for (const signal of ["SIGINT", "SIGTERM", "SIGKILL"] as const) {
  rmSync(join(desk, "slow"), { force: true })
  const k = spawn("./marrow", ["seal", "--dist", dist], { cwd: app, env: { ...process.env, ...own, ...signs, SLOW: "1" }, stdio: "ignore", detached: true })
  const wait = async (what: string, until: () => boolean) => { for (let i = 0; i < 1200; i++) { if (until()) return; await new Promise((r) => setTimeout(r, 50)) }; holds(what, false) }
  await wait("it signs", () => existsSync(join(desk, "slow")))
  holds("there is a keychain while it does", readdirSync(mine).some((f) => existsSync(join(mine, f, "marrow.keychain-db"))))
  // What a terminal sends goes to all of its group; what kills goes to the program.
  if (signal === "SIGKILL") process.kill(Number(run(["pgrep", "-P", String(k.pid)]).trim()), signal); else process.kill(-k.pid!, signal)
  await wait("after " + signal + " nothing of it is left", () => !readdirSync(mine).some((f) => f.startsWith("marrow-sign")))
  same("nor in the list", list(), before)
}
done("signing with the APPLE_ variables")
