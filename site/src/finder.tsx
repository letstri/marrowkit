import { useNavigate } from "@tanstack/react-router"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@ui-sdk/react/command"
import { useEffect, useState } from "react"
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "@ui-sdk/react/dialog"
import { taken } from "./early"
import { at, place } from "./pages"

/** A page, a heading or a name: what it is called, where it stands, its address, the words under it, and what else people call it. */
export type Entry = { t: string; s: string; p: string; x: string; a?: string[] }
const MOST = 40
let index: Promise<Entry[]> | undefined
const load = () => (index ??= fetch(at("/search.json")).then((r) => r.json()).catch(() => { index = undefined; return [] }))

/** One name however it is written: text-field, text_field and Text field. */
const plain = (s: string) => s.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim()

/** The nearest first: a page by its name or by another it is known by, then a heading, then a page's or a heading's words; a start before a middle. */
export function rank(all: Entry[], query: string): Entry[] {
  const whole = plain(query)
  const words = whole.split(" ").filter(Boolean)
  if (!words.length) return all.filter((e) => !e.p.includes("#")).slice(0, MOST)
  const score = (e: Entry) => {
    // An item of a package is also looked for as code says it: router.Pattern. What only stands under a name is not called it.
    const name = plain(e.t), called = plain(`${e.s}.${e.t}`), also = e.a ?? []
    const text = plain(`${called} ${also.join(" ")} ${e.x}`)
    if (!words.every((w) => text.includes(w))) return 0
    const near = name === whole || called === whole ? 40 : also.includes(whole) ? 38 : name.startsWith(whole) || (whole.includes(".") && called.startsWith(whole)) ? 30 : also.some((n) => n.startsWith(whole)) ? 25 : name.split(/[^\p{L}\p{N}]+/u).some((n) => n.startsWith(whole)) ? 20 : words.every((w) => name.includes(w)) ? 10 : 1
    return near + (e.p.includes("#") ? 0 : 5) - Math.min(name.length, 99) / 100
  }
  return all.map((e) => [score(e), e] as const).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).slice(0, MOST).map(([, e]) => e)
}
/** Where it is: the section, and in it what it is of. */
const stands = (e: Entry) => { const s = place(e.p.split("#")[0])?.section.name; return !s || s === e.s ? e.s : `${s}, ${e.s}` }
/** One row's own name: two may lead to one place. */
const row = (e: Entry) => `${e.p} ${e.t}`

export default function Finder({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const go = useNavigate()
  const [all, setAll] = useState<Entry[]>()
  const [query, setQuery] = useState("")
  const [lit, setLit] = useState<string | null>(null)
  // Enter before the index is in: it holds until what is typed has its results.
  const [held, setHeld] = useState(false)
  // The nearest is picked however late the index came: Enter always has something to open.
  const found = rank(all ?? [], query)
  const picked = found.some((e) => row(e) === lit) ? lit : found[0] ? row(found[0]) : null
  const visit = (p: string) => { onOpenChange(false); const [to, hash] = p.split(" ")[0].split("#"); void go({ to, hash }) }
  useEffect(() => { if (open) void load().then(setAll); else { setQuery(""); setHeld(false) } }, [open])
  useEffect(() => { if (open && held && all) { setHeld(false); if (picked) visit(picked) } })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className="finder-back" />
      <DialogContent className="finder" finalFocus=".find">
        <DialogTitle render={<h2 />}>Search</DialogTitle>
        <Command query={query} onQueryChange={(q) => { setQuery(q); setLit(null); setHeld(false) }} value={picked} onValueChange={(v, { reason }) => { if (reason === "list-navigation" || reason === "item-hover") setLit(v) }} filter={false} onAction={visit}>
          <CommandInput className="finder-field" onFocus={() => { const was = taken(); if (was.text) setQuery(was.text); if (was.go) setHeld(true) }}
            onKeyDown={(e) => { if (e.key === "Enter" && !all && !e.nativeEvent.isComposing) setHeld(true) }} aria-label="Search" placeholder="A component, a function, a word" />
          <CommandList className="finder-list" aria-label="Found">
            {found.map((e) => (
              <CommandItem key={row(e)} value={row(e)} label={e.t} className="finder-item"><span>{e.t}</span><small>{stands(e)}</small></CommandItem>
            ))}
          </CommandList>
          <CommandEmpty className="finder-none">{!all ? "Looking…" : index ? "Nothing here is called that." : "The search did not come. Try once more."}</CommandEmpty>
        </Command>
      </DialogContent>
    </Dialog>
  )
}