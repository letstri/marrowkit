import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

// Which file of kit/ a component is in, for all who say it: the archive's index, and so `marrow add`, and the component's page.

const dir = fileURLToPath(new URL("../kit", import.meta.url))
/** What a source declares at its top. */
export const DECLARES = /^(?:pub |priv )?(?:fn|struct|enum|trait|const|type) (\w+)(?!\w*\.)/gm
/** The kit's files, without their tests. */
export const kit = readdirSync(dir).filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood")).sort()
/** The file each name of the kit is declared in. */
export const home = new Map(kit.flatMap((f) => [...readFileSync(join(dir, f), "utf8").matchAll(DECLARES)].map((m) => [m[1], f] as const)))

/** One that nothing in its file is named for: it is called from `update`. */
const SAID: Record<string, string> = { toaster: "toast.blood" }

/** The file of a component by its name: where the function of that name is, else the file of that name, else where its parts are (menu_trigger is one of menu). */
export function fileOf(name: string): string {
  const file = home.get(name) ?? (kit.includes(name + ".blood") ? name + ".blood" : [...home].find(([n]) => n.startsWith(name + "_"))?.[1] ?? SAID[name])
  if (!file) throw new Error(`release/home.ts: no file of kit/ is ${name}'s`)
  return file
}
