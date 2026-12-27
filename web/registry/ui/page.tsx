import { useEffect, useRef, type ComponentProps } from "react"
import { cn } from "@/lib/utils"

const look = {
  root: "mk mx-auto flex w-full max-w-[calc(480px+2*var(--mk-space-8))] flex-col gap-(--mk-space-4) p-(--mk-space-8) font-mk text-mk-fg",
  list: "mk flex w-full min-w-0 list-none flex-col",
  item: "mk flex min-h-(--mk-h-row) w-full min-w-0 items-center gap-(--mk-space-2)",
}

// The page shown last. The first of all takes no focus: the browser has just put the person there.
let shown: HTMLElement | null = null

/** A screen: a column 480 px wide in the middle, which the document scrolls. One that takes another's
    place takes the keyboard too, on its title, else its first control; one route that shows two
    screens (`/tasks/1`, `/tasks/2`) gives each its `key`. */
function Page({ className, ...props }: ComponentProps<"main">) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const page = ref.current!
    const at = document.activeElement
    // A field that stayed keeps the keyboard, and so does what the new screen gave it to.
    const stays = page.contains(at) || at?.matches("input, textarea, select, [contenteditable]")
    if (shown && shown !== page && !stays) (page.querySelector<HTMLElement>("[data-slot=title]") ?? page.querySelector<HTMLElement>("a[href], button:enabled, input:enabled, textarea:enabled, [tabindex='0']"))?.focus({ preventScroll: true })
    shown = page
  }, [])
  return <main ref={ref} data-slot="page" className={cn(look.root, className)} {...props} />
}

/** A list, named by its `aria-label`. (Safari takes one with no markers for none, unless it is told.) */
function List({ className, ...props }: ComponentProps<"ul">) {
  return <ul role="list" data-slot="list" className={cn(look.list, className)} {...props} />
}

/** One of a List: a row that holds controls and is never one itself. */
function Item({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="item" className={cn(look.item, className)} {...props} />
}

export { Page, List, Item }
