import { useNavigate } from "@tanstack/react-router"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@ui-sdk/react/command"
import { useEffect, useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { taken } from "./early"

/** A page, a heading or a name: what it is called, where it stands, its address, the words under it, and of a compiler's error its fixed words. */
export type Entry = { t: string; s: string; p: string; x: string; w?: string[] }
const MOST = 40
let index: Promise<Entry[]> | undefined
const load = () => (index ??= fetch("/search.json").then((r) => r.json()).catch(() => { index = undefined; return [] }))

/** Whether what is typed is this error as it was printed: its fixed words, in order. */
function prints(typed: string, fixed: string[]): boolean {
  let at = 0
  return fixed.join("").trim().length > 5 && fixed.every((w, i) => { const n = typed.indexOf(w.toLowerCase(), at); at = n + w.length; return i ? n >= 0 : n === 0 })
}

/** The nearest first: an error as printed, a page by its name, then a heading, then a page's or a heading's words; a start before a middle. */
export function rank(all: Entry[], query: string): Entry[] {
  // An error is pasted with the file and line it was found at.
  const typed = query.trim().toLowerCase().replace(/^\S+:\d+: /, "")
  const words = typed.split(/\s+/).filter(Boolean)
  if (!words.length) return all.filter((e) => !e.p.includes("#") && e.x !== "token").slice(0, MOST)
  const whole = words.join(" ")
  const score = (e: Entry) => {
    if (e.w && prints(typed, e.w)) return 60 + Math.min(e.w.join("").length, 99) / 100
    // An item of a package is also looked for as code says it: flow.Beats.
    const name = e.t.toLowerCase(), called = `${e.s}.${name}`.toLowerCase()
    const text = `${called} ${e.x}`
    if (!words.every((w) => text.includes(w))) return 0
    const near = name === whole || called === whole ? 40 : name.startsWith(whole) || called.startsWith(whole) ? 30 : name.split(/[^\p{L}\p{N}]+/u).some((n) => n.startsWith(whole)) ? 20 : words.every((w) => name.includes(w)) ? 10 : 1
    return near + (e.p.includes("#") ? 0 : 5) - Math.min(name.length, 99) / 100
  }
  return all.map((e) => [score(e), e] as const).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).slice(0, MOST).map(([, e]) => e)
}
/** One row's own name: two may lead to one place. */
const row = (e: Entry) => `${e.p} ${e.t}`

export default function Finder({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const go = useNavigate()
  const [all, setAll] = useState<Entry[]>()
  const [query, setQuery] = useState("")
  const [at, setAt] = useState<string | null>(null)
  // Enter before the index is in: it holds until what is typed has its results.
  const [held, setHeld] = useState(false)
  // The nearest is picked however late the index came: Enter always has something to open.
  const found = rank(all ?? [], query)
  const picked = found.some((e) => row(e) === at) ? at : found[0] ? row(found[0]) : null
  const visit = (p: string) => { onOpenChange(false); void go({ href: p.split(" ")[0] }) }
  useEffect(() => { if (open) void load().then(setAll); else { setQuery(""); setHeld(false) } }, [open])
  useEffect(() => { if (open && held && all) { setHeld(false); if (picked) visit(picked) } })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Search" className="finder top-[12dvh] mt-0 w-140" finalFocus=".find">
        <Command query={query} onQueryChange={(q) => { setQuery(q); setAt(null); setHeld(false) }} value={picked} onValueChange={(v, { reason }) => { if (reason === "list-navigation" || reason === "item-hover") setAt(v) }} filter={false} onAction={visit}>
          <CommandInput className="finder-field" onFocus={() => { const was = taken(); if (was.text) setQuery(was.text); if (was.go) setHeld(true) }}
            onKeyDown={(e) => { if (e.key === "Enter" && !all && !e.nativeEvent.isComposing) setHeld(true) }} aria-label="Search" placeholder="A component, a function, an error's words" />
          <CommandList className="finder-list" aria-label="Found">
            {found.map((e) => (
              <CommandItem key={row(e)} value={row(e)} label={e.t} className="finder-item"><span>{e.t}</span><small>{e.s}</small></CommandItem>
            ))}
          </CommandList>
          <CommandEmpty className="finder-none">{!all ? "Looking…" : index ? "Nothing here is called that." : "The search did not come. Try once more."}</CommandEmpty>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
