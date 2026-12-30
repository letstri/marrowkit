import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

// The templates of `marrow new`, for all who tell of them: the archive (archive.ts), and so the command, and the site.
// A template is one file, templates/<name>.blood, whose first comment is its name and its line; the test and ship.blood
// beside them go into every app. To check, test and run them while you work: release/apps.ts.

const root = fileURLToPath(new URL("..", import.meta.url))
const read = (path: string) => readFileSync(join(root, path), "utf8")

/** In the order they are offered. The first is what an app is when nobody says. */
const NAMES = ["empty", "sidebar", "chat", "dashboard", "editor", "settings", "menu-bar"]

/** What goes into every app beside its `main.blood`. */
export const SHARED = ["main_tests.blood", "ship.blood"]

export type Template = { name: string; title: string; line: string; source: string }
export const templates: Template[] = NAMES.map((name) => {
  const source = read(`templates/${name}.blood`)
  const [, title, line] = /^namespace app\n\n\/\/ ([^:\n]+): (.+)\.\n/.exec(source) ?? []
  if (!title) throw new Error(`templates/${name}.blood does not begin with "// Its name: what it is."`)
  return { name, title, line: line[0].toUpperCase() + line.slice(1), source }
})
for (const f of readdirSync(join(root, "templates"))) if (!SHARED.includes(f) && !NAMES.includes(f.replace(/\.blood$/, ""))) throw new Error(`release/templates.ts does not name templates/${f}`)
