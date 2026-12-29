import { read, there } from "./files.ts"

// What MarrowKit is made of, a layer over another. What each stands on is README.md's table, and how a
// package is taken alone is all/package.blood: a package in no layer, or in two, stops the build.

export type Layer = { id: string; name: string; line: string; only?: string; on: string[]; parts: { name: string; code?: string; to: string; line: string }[] }

/** The packages are the members of the workspace that have a README of their own; seal is a program of a signer's, which no app takes. */
const all = [...read("workspace.blood").matchAll(/"(\w+)"/g)].map((m) => m[1]).filter((n) => there(`${n}/README.md`) && n !== "seal")
/** Those an app calls. marrow is a command, with a page of its own. */
export const PACKAGES = all.filter((n) => n !== "marrow")
const pkg = (code: string, line: string) => ({ name: code, code, to: "/packages/" + code, line })
const LAYERS: Omit<Layer, "on">[] = [
  { id: "release", name: "Release", line: "Turns the app into one people download.", only: "your app exists and has to be shipped", parts: [
    { name: "marrow", code: "marrow", to: "/marrow", line: "the command that builds and signs" }, pkg("update", "a new version comes by itself"), pkg("native", "finds the fonts inside it"),
    { name: "MarrowKit Cloud", to: "/cloud", line: "the same from a page" },
  ] },
  { id: "app", name: "Your app", line: "Your state and your screens.", parts: [{ name: "Notes", to: "/start", line: "the app the path builds" }] },
  { id: "components", name: "Components", line: "Buttons, menus, tables, drawn. You copy the files and own them.", only: "you want controls that are finished", parts: [{ name: "All components", code: "kit", to: "/components", line: "a folder in your app" }] },
  { id: "behaviour", name: "Behaviour", line: "How controls act, with no look.", only: "you draw every control yourself", parts: [pkg("prim", "keyboard, menus, lists, dragging"), pkg("edit", "a text with a caret and undo")] },
  { id: "core", name: "State and data", line: "What the app knows, with no window.", only: "your program has no window", parts: [
    pkg("rx", "values that follow others"), pkg("flow", "what has to be waited for"), pkg("route", "screens, and the way back"),
  ] },
  { id: "tests", name: "Tests", line: "Work a screen with no window open.", only: "you test a window made on Blood's ui", parts: [pkg("probe", "presses, types and reads"), pkg("snap", "draws a screen to a file")] },
  { id: "blood", name: "Blood", line: "The language, its windows and its drawing. Not ours.", parts: [{ name: "Windows and drawing", code: "ui", to: "https://github.com/anomalyco/blood", line: "a package of Blood" }] },
]

/** What README.md's table says a package needs. */
const needs = (name: string) => [...(new RegExp(`^\\| \\[${name}\\]\\(.* \\| ([^|]+) \\|$`, "m").exec(read("README.md"))?.[1] ?? "").matchAll(/`([\w.]+)`/g)].map((m) => m[1])

export const layers: Layer[] = LAYERS.map((l) => {
  const mine = l.parts.map((p) => p.code ?? p.name)
  const on = [...new Set(mine.flatMap(needs).filter((n) => !mine.includes(n)).map((n) => LAYERS.find((l) => l.parts.some((p) => p.code === n && p.to.startsWith("/packages/")))?.name ?? "Blood"))].filter((n) => n !== l.name)
  return { ...l, on: on.sort((a, b) => Number(b === "Blood") - Number(a === "Blood")) }
})
for (const n of all) if (layers.flatMap((l) => l.parts).filter((p) => p.code === n).length !== 1) throw new Error(`gen/layers.ts: ${n} is not in one layer`)

/** The address packages are fetched from, as README.md's manifest has it. */
const url = /source: \.Git \{ url: "(https:[^"]+)"/.exec(read("README.md"))![1]
/** The repository's page. */
export const repo = url.replace(/\.git$/, "")
const lines = read("all/package.blood").split("\n").map((l) => l.trim()), line = (n: string) => lines.find((l) => l.startsWith(`Dep { name: "${n}"`))!
const draws = (name: string) => /name: "ui"/.test(read(`${name}/package.blood`))
/** What a `Dep` allows, as `blood pkg add` is told it. */
const allowed = (dep: string) => [
  ...(dep.includes("allow_ffi: true") ? ["--allow-ffi"] : []), ...[.../allow_callbacks: \[(.*?)\]/.exec(dep)?.[1].matchAll(/"(\w+)"/g) ?? []].map((m) => "--allow-callback=" + m[1]),
  ...[/ caps: \[(.*?)\]/.exec(dep)?.[1].replace(/[. ]/g, "")].filter(Boolean).map((c) => "--caps=" + c),
]
/** The commands that bring one package alone, run in the app's folder; one that draws needs Blood's ui before it. */
export const add = (name: string) => [
  ...(draws(name) ? [["blood pkg add ui", ...allowed(line("ui"))].join(" ")] : []),
  [`blood pkg add ${url}`, `--path=${name}`, "--branch=main", ...allowed(line(name))].join(" "),
].join("\n")
/** What they write in `deps`. */
export function dep(name: string): string {
  return [line(name).replace(`"${name}"`, `"${name}", source: .Git { url: "${url}", branch: "main", path: "${name}" }`), ...(draws(name) ? [line("ui")] : [])].join("\n")
}
