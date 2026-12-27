import { useNavigate } from "@tanstack/react-router"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@ui-sdk/react/command"
import { useEffect, useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"

type Entry = { t: string; s: string; p: string; x: string }
const MOST = 40
let index: Promise<Entry[]> | undefined
const load = () => (index ??= fetch("/search.json").then((r) => r.json()).catch(() => { index = undefined; return [] }))

/** The nearest first: a page by its name, then a heading, then a page's or a heading's words; a start before a middle. */
export function rank(all: Entry[], query: string): Entry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return all.filter((e) => !e.p.includes("#")).slice(0, MOST)
  const score = (e: Entry) => {
    const [name, text] = [e.t.toLowerCase(), `${e.t} ${e.s} ${e.x}`.toLowerCase()]
    if (!words.every((w) => text.includes(w))) return 0
    const whole = words.join(" ")
    const near = name === whole ? 40 : name.startsWith(whole) ? 30 : name.split(/[^\p{L}\p{N}]+/u).some((n) => n.startsWith(whole)) ? 20 : words.every((w) => name.includes(w)) ? 10 : 1
    return near + (e.p.includes("#") ? 0 : 5) - Math.min(name.length, 99) / 100
  }
  return all.map((e) => [score(e), e] as const).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).slice(0, MOST).map(([, e]) => e)
}

export default function Finder({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const go = useNavigate()
  const [all, setAll] = useState<Entry[]>()
  const [query, setQuery] = useState("")
  const [at, setAt] = useState<string | null>(null)
  // The nearest is picked however late the index came: Enter always has something to open.
  const found = rank(all ?? [], query)
  const picked = found.some((e) => e.p === at) ? at : found[0]?.p ?? null
  useEffect(() => { if (open) { setQuery(""); void load().then(setAll) } }, [open])
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Search" className="finder">
        <Command query={query} onQueryChange={(q) => { setQuery(q); setAt(null) }} value={picked} onValueChange={(v, { reason }) => { if (reason === "list-navigation" || reason === "item-hover") setAt(v) }} filter={false} onAction={(p) => { onOpenChange(false); void go({ href: p }) }}>
          <CommandInput className="finder-field" aria-label="Search" placeholder="A component, a function, an error's words" />
          <CommandList className="finder-list" aria-label="Found">
            {found.map((e) => (
              <CommandItem key={e.p} value={e.p} label={e.t} className="finder-item"><span>{e.t}</span><small>{e.s}</small></CommandItem>
            ))}
          </CommandList>
          {all && <CommandEmpty className="finder-none">Nothing here is called that.</CommandEmpty>}
        </Command>
      </DialogContent>
    </Dialog>
  )
}
