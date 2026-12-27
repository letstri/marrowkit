#!/bin/sh
# The one gate of the repository.
#
#   sh check.sh                  every step, in the order below
#   sh check.sh compiler         the steps of one part; several may be named:
#                                private desktop compiler web example site
#   sh check.sh installs         the two install paths of docs/WEB.md in scratch apps; it needs the
#                                network, so it runs only when named
#
#   private    nothing of another application, no person's path or address, no maker's logo; one version and one licence
#   desktop    desktop/check.sh
#   compiler   marrow's check, tests and lint; the tokens it writes are the committed ones; what it
#              writes for the example type-checks; the contract matches the kit and the web
#   web        the plain stylesheet compiled again is the committed one; the registry is valid and
#              serves only web/registry; the gallery, built with Tailwind and without, looks the same
#   example    the tasks example: core, desktop app, then the web app, whose committed files are what
#              marrow writes from the source; the example with no Tailwind
#   site       the documentation: written whole from the repository, so what has no page, a sample whose
#              text has moved, a link that leads nowhere or a page over its weight fails its build
#   browser    (part of web, example and site) Playwright on each built site
#
# A step whose part is not in the repository yet is skipped and named; it runs by itself once the
# file it waits for exists, so nobody edits this script to turn one on. Everything is written to a
# temporary folder or to a folder .gitignore names (.blood, dist, .tanstack, test-results), and each
# site is served on a free port, so two worktrees can run this at once.
#
# It needs Blood (desktop/install.sh), Node and, once a clone: pnpm install
# MK_BROWSERS=all fails when a browser is missing, instead of leaving it out by name.
set -eu
LC_ALL=C
export LC_ALL
root=$(cd "$(dirname "$0")" && pwd -P)
cd "$root"
tmp=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$tmp"' EXIT
trap 'exit 1' HUP INT TERM
: > "$tmp/skipped"

step=start
say() { step=$*; printf 'check: %s\n' "$*"; }
skip() { printf 'check: skip: %s\n' "$*"; printf '%s\n' "$*" >> "$tmp/skipped"; }
die() { printf 'check: %s\ncheck: FAILED at: %s\n' "$*" "$step" >&2; exit 1; }
# A command whose output matters only when it fails.
run() { "$@" > "$tmp/log" 2>&1 || { cat "$tmp/log" >&2; die "did not pass: $*"; }; }

# Every file Git has or would take, without desktop/ files that quote the names they look for.
files() { git ls-files -co --exclude-standard | while IFS= read -r f; do [ ! -f "$f" ] || printf '%s\n' "$f"; done; }

private() {
    say "private: names, paths, addresses, logos"
    # Each pattern has one letter in brackets, so this file does not match itself.
    app='(^|[^A-Za-z])Fina[l]([^A-Za-z]|$)|fina[l]-ui|Fina[l]Marks|~/\.fina[l]|[b]loomkit|[-]-bk-'
    makers='claud[e]|code[x]|opena[i]|antigravit[y]|gro[k]|anthropi[c]|postho[g]'
    person='/Users/[A-Za-z]|[/]private/tmp|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z][A-Za-z]+'
    files > "$tmp/files"
    # desktop/check.sh holds the same patterns plainly; the installer and the font licence are others' texts.
    grep -vx 'desktop/check\.sh' "$tmp/files" > "$tmp/texts"
    grep -vxE 'desktop/install\.sh|desktop/fonts/OFL\.txt' "$tmp/texts" > "$tmp/ours"
    found() { # <list> <what> <grep flags...>
        list=$1; what=$2; shift 2
        if tr '\n' '\0' < "$list" | xargs -0 grep -n "$@" /dev/null >&2; then die "$what (above)"; fi
    }
    found "$tmp/texts" "another application's name" -IE -e "$app"
    found "$tmp/texts" "a maker's name" -IiE -e "$makers"
    found "$tmp/ours" "a person's folder or address" -IE -e "$person"
    # Fonts, pictures and wasm too: a build can leave its folder in them.
    found "$tmp/ours" "a person's folder in a binary file" -aE -e '/Users/[A-Za-z]'
    if grep -iE "$makers" "$tmp/files" >&2 || grep -E 'Marks|(^|/)marks\.(json|py)$' "$tmp/files" >&2; then die "a file named as a maker's logo (above)"; fi

    say "private: one version, one licence"
    version=$(sed -n 's/^pub const VERSION: str = "\([^"]*\)".*/\1/p' desktop/all/marrowkit.blood)
    [ -n "$version" ] || die "desktop/all/marrowkit.blood has no VERSION"
    for m in compiler/package.blood examples/*/*/package.blood; do
        grep -q "^ *version: \"$version\"" "$m" || die "$m is not at version $version"
    done
    # desktop/ has the licence too, for whoever takes that folder alone; a comment may stand over it there.
    sed -n '/^MIT License/,$p' desktop/LICENSE.md | diff LICENSE - >&2 || die "LICENSE and desktop/LICENSE.md differ (above)"
    grep -q "^## $version" CHANGELOG.md || die "CHANGELOG.md has no section for $version"
}

desktop() {
    say "desktop: desktop/check.sh"
    sh desktop/check.sh || die "desktop/check.sh did not pass"
}

# Lint of one package, silent but for its findings. The kit copied into an app is linted in desktop/.
lint() {
    out=$(blood lint "$1" 2>&1 | grep -E '((advice|warning|error) lint\[|^error)' | grep -v '/kit/' || true)
    [ -z "$out" ] || { printf '%s\n' "$out" >&2; die "lint has findings in $1; blood-lint.json holds the answered ones"; }
}
# A machine that has not built this yet has none of the packages package.lock names; one that has fetches nothing.
fetched() { [ -n "${got:-}" ] || run blood pkg fetch; got=1; }
blood_package() { fetched; run blood check "$1"; run blood test "$1"; lint "$1"; }

marrow=$tmp/marrow
built_marrow() { fetched; [ -x "$marrow" ] || run blood build compiler -o "$marrow"; }

compiler() {
    say "compiler: blood check, test, lint"
    if grep 'Dep {' compiler/package.blood | grep -v 'source: \.Blood'; then die "compiler/ depends on a package that is not Blood's own (above)"; fi
    blood_package compiler

    say "compiler: marrow tokens writes the committed tokens.css"
    if [ -f compiler/tokens.blood ]; then
        built_marrow
        run "$marrow" tokens desktop/kit/theme.blood desktop/kit/motion.blood desktop/kit/pixel.blood -o "$tmp/tokens.css"
        diff web/registry/styles/tokens.css "$tmp/tokens.css" >&2 || die "web/registry/styles/tokens.css is stale: run marrow tokens"
    else skip "marrow tokens (waits for compiler/tokens.blood)"; fi

    say "compiler: marrow bind writes TypeScript that checks"
    if [ ! -f compiler/bind.blood ]; then skip "marrow bind (waits for compiler/bind.blood)"
    elif ! grep -q '^pub fn update(' examples/tasks/core/*.blood; then skip "marrow bind on the example (waits for update in examples/tasks/core)"
    else
        node_ready
        built_marrow
        copy_tree
        mkdir "$tmp/bind"
        (cd "$tmp/tree" && run "$marrow" types examples/tasks/core/core.blood -o "$tmp/bind/types.ts" && run "$marrow" bind examples/tasks/core/core.blood -o "$tmp/bind")
        # Beside the web package, whose types it needs; the folder is one .gitignore names.
        rm -rf web/dist/bind; mkdir -p web/dist/bind; cp -R "$tmp/bind/." web/dist/bind/
        printf '{ "extends": "../../tsconfig.json", "include": ["."] }\n' > web/dist/bind/tsconfig.json
        (cd web && run pnpm exec tsc --noEmit -p dist/bind)
    fi

    say "compiler: marrow check-contract"
    if [ -f compiler/contract.blood ]; then
        built_marrow
        run "$marrow" check-contract web/contract.marrow --kit desktop/kit --web web/registry
    else skip "marrow check-contract (waits for compiler/contract.blood)"; fi
}

node_ready() { [ -d node_modules ] && [ -d web/node_modules ] || die "run \"pnpm install\" once in this clone"; }

# The repository as a clone has it, for a command that writes beside its sources.
copy_tree() {
    [ ! -d "$tmp/tree" ] || return 0
    mkdir "$tmp/tree"
    files > "$tmp/tree.files"
    tar -cf - -T "$tmp/tree.files" | (cd "$tmp/tree" && tar -xf -)
}

# A site: built with its pages, type-checked, then Playwright on what was built.
built_site() { # <package folder>
    say "$1: vite build, tsc"
    (cd "$1" && run pnpm run build && run pnpm run typecheck)
    say "$1: browser tests"
    (cd "$1" && run pnpm run test)
    grep '^skip: ' "$tmp/log" | sed 's/^skip: //' | sort -u | while IFS= read -r l; do skip "$1 in $l"; done
}

web() {
    node_ready
    say "web: marrowkit.plain.css is what the components compile to"
    (cd web && run node plain.mjs "$tmp/plain.css")
    diff web/registry/styles/marrowkit.plain.css "$tmp/plain.css" >&2 || die "web/registry/styles/marrowkit.plain.css is stale: in web/, pnpm run plain"

    say "web: the registry"
    run pnpm exec shadcn registry validate
    node -e '
const fs = require("fs"), path = require("path"), root = process.cwd(), ours = path.join(root, "web", "registry") + path.sep
const bad = (m) => { console.error(m); process.exitCode = 1 }
const r = JSON.parse(fs.readFileSync("registry.json", "utf8"))
if (r.include) bad("registry.json: \"include\" is not used here: list every item in this file")
for (const item of r.items) for (const f of item.files ?? []) {
  const at = path.resolve(root, f.path)
  if (!fs.existsSync(at)) bad(item.name + ": " + f.path + " does not exist")
  else if (!fs.realpathSync(at).startsWith(ours)) bad(item.name + ": " + f.path + " is outside web/registry")
}
// What a file imports, its item says: pnpm lets an app import only what its package.json names. The app has
// React and Vite already; the plain look asks the app for two imports of its own, those of examples/plain.
const needs = (text) => [...text.matchAll(/(?:from|import) "([^"]+)"/g)].map((m) => m[1]).filter((i) => !/^([.@]?\/|\.|node:)/.test(i)).map((i) => i.split("/").slice(0, i[0] === "@" ? 2 : 1).join("/"))
for (const item of r.items) {
  const has = [...(item.dependencies ?? []).map((d) => d.replace(/(?!^)@.*/, "")), "react", "react-dom", "vite", "tailwindcss"]
  const texts = (item.files ?? []).map((f) => fs.readFileSync(f.path, "utf8"))
  if (item.name === "marrowkit-plain") texts.push(...fs.readFileSync("examples/plain/src/main.tsx", "utf8").split("\n").filter((l) => /\.css"$/.test(l)))
  for (const i of new Set(texts.flatMap(needs))) if (!has.includes(i)) bad(item.name + " imports " + i + ", and does not list it")
}' || die "registry.json serves what it should not (above)"
    built_site web
}

example() {
    say "example: the core and the desktop app"
    # The core is compiled to wasm and shared by every platform: no ui in it.
    if grep -nE '(^|[^A-Za-z_."])ui\.[A-Za-z]' examples/tasks/core/*.blood | grep -vE '^[^:]*:[0-9]+: *//' >&2 \
        || grep -nE 'name: "ui[".]' examples/tasks/core/package.blood >&2; then die "examples/tasks/core names ui (above)"; fi
    blood_package examples/tasks/core
    blood_package examples/tasks/app
    if [ -d examples/tasks/app/kit ]; then
        for f in desktop/kit/*.blood; do
            sed '1s/^namespace .*/namespace tasks_app/' "$f" | cmp -s - "examples/tasks/app/kit/$(basename "$f")" \
                || die "examples/tasks/app/kit/$(basename "$f") is not desktop/kit's in the namespace tasks_app"
        done
    else skip "the example's copy of the kit is the kit (waits for examples/tasks/app/kit)"; fi
    run blood build examples/tasks/app -o "$tmp/tasks_app"

    say "example: marrow web writes the committed files"
    if [ ! -f compiler/view.blood ]; then skip "marrow web (waits for compiler/view.blood)"
    elif [ ! -f examples/tasks/app/screens.blood ]; then skip "marrow web (waits for examples/tasks/app/screens.blood)"
    else
        built_marrow
        copy_tree
        (
            cd "$tmp/tree"
            run "$marrow" web examples/tasks/core/core.blood examples/tasks/app/screens.blood \
                --contract web/contract.marrow --routes examples/tasks/web/routes.marrow --out "$tmp/out"
        )
        (cd "$tmp/out" && find . -type f) > "$tmp/written"
        [ -s "$tmp/written" ] || die "marrow web wrote nothing"
        while IFS= read -r f; do
            cmp "$tmp/out/$f" "examples/tasks/web/src/$f" >&2 || die "examples/tasks/web/src/$f is stale: run marrow web"
        done < "$tmp/written"
        cmp "$tmp/tree/examples/tasks/core/wasm.blood" examples/tasks/core/wasm.blood >&2 || die "examples/tasks/core/wasm.blood is stale: run marrow web"
    fi

    node_ready
    built_site examples/tasks/web

    say "example: an app of one's own, as examples/new.mjs makes it"
    run node examples/new.mjs "$tmp/new"
    (
        # Its packages are put beside it, since the commit it would fetch may not be there yet.
        for p in rx route flow edit prim probe; do cp -R "desktop/$p" "$tmp/new/$p"; done
        rm -rf "$tmp"/new/*/.blood
        cd "$tmp/new"
        grep -q "source: .Git { url: \"https://github.com/letstri/marrowkit.git\", $(cd "$root" && node -p 'require("./package.json").config.ref'), path: \"desktop/rx\" }" core/package.blood || die "core/package.blood fetches rx from somewhere else"
        for m in core app; do sed 's/, source: \.Git {[^}]*}//' "$m/package.blood" > "$tmp/manifest" && cp "$tmp/manifest" "$m/package.blood"; done
        sed 's/"core", "app"/&, "rx", "route", "flow", "edit", "prim", "probe"/' workspace.blood > "$tmp/manifest" && cp "$tmp/manifest" workspace.blood
        run blood pkg lock
        run blood check
        run blood test app
        run blood build app -o "$tmp/new_app"
        ln -s "$root/examples/tasks/web/node_modules" web/node_modules
        cd web
        run npx --no-install vite build
        run npx --no-install tsc --noEmit
        [ -s dist/client/index.html ] || die "the site of a new app was not written"
    )

    say "example: the kit with no Tailwind"
    if [ -f examples/plain/vite.config.ts ]; then
        (cd examples/plain && run pnpm list --depth Infinity --parseable && if grep -i tailwind "$tmp/log" >&2; then die "examples/plain depends on Tailwind (above)"; fi)
        built_site examples/plain
        if grep -rliE 'tailwindcss|@tailwind' examples/plain/dist >&2; then die "examples/plain was built with Tailwind (above)"; fi
    else skip "examples/plain (waits for its vite.config.ts)"; fi
}

site() {
    node_ready
    fetched
    say "site: the commands its pages show are sound shell"
    for f in site/samples/*.sh; do run sh -n "$f"; done
    built_site site
}

installs() {
    node_ready
    say "installs: an app with Tailwind and one without"
    (cd web && node installs.mjs) || die "an install path of docs/WEB.md does not work (above)"
}

all="private desktop compiler web example site"
if [ $# -eq 0 ]; then
    set -- $all
    skip "the two install paths (they need the network: sh check.sh installs)"
fi
for part in "$@"; do
    case $part in private | desktop | compiler | web | example | site | installs) ;; *) die "no part named $part: $all installs" ;; esac
done
for part in "$@"; do "$part"; done

if [ -s "$tmp/skipped" ]; then
    printf 'check: ok, with these skipped:\n'
    sed 's/^/check:   /' "$tmp/skipped"
else printf 'check: ok\n'; fi
