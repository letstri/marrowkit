import { Tabs as Base, TabsIndicator, TabsList as List, TabsPanel as Panel, TabsTab as Tab } from "@ui-sdk/react/tabs"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

// The picked tab carries its own fill until the page can measure it; then the indicator does, and slides.
const look = {
  root: "mk flex w-full min-w-0 flex-col gap-(--mk-space-4) font-mk",
  list: "mk group/tabs relative isolate flex max-w-full flex-wrap gap-(--mk-space-1)",
  tab: "mk notch inline-flex min-h-(--mk-h-control) max-w-full cursor-default select-none items-center gap-(--mk-space-3) wrap-break-word px-(--mk-space-5) py-1 text-(length:--mk-text-sm) leading-4 text-mk-muted hover:text-mk-fg not-data-selected:hover:[--mk-fill:var(--mk-color-accent)] active:[--mk-fill:var(--mk-color-selected)] data-selected:text-mk-fg data-selected:dither group-has-data-visible/tabs:data-selected:[--mk-pattern:none] data-disabled:opacity-(--mk-dim) forced-colors:data-selected:border-2 forced-colors:data-selected:border-[Highlight]",
  indicator: "notch dither absolute top-(--active-tab-top) left-(--active-tab-left) -z-1 h-(--active-tab-height) w-(--active-tab-width) transition-[left,width] duration-(--mk-slide) ease-(--mk-ease-out) not-data-visible:hidden forced-colors:hidden",
  panel: "mk outline-offset-1",
}

type Styled<T> = T & { className?: string }

function Tabs({ className, ...props }: Styled<ComponentProps<typeof Base>>) {
  return <Base className={cn(look.root, className)} {...props} />
}

/** The row of tabs; name it with `aria-label`. */
function TabsList({ className, children, ...props }: Styled<ComponentProps<typeof List>> & { children?: ReactNode }) {
  return <List className={cn(look.list, className)} {...props}>{children}<TabsIndicator className={look.indicator} /></List>
}

function TabsTab({ className, ...props }: Styled<ComponentProps<typeof Tab>>) {
  return <Tab className={cn(look.tab, className)} {...props} />
}

function TabsPanel({ className, ...props }: Styled<ComponentProps<typeof Panel>>) {
  return <Panel className={cn(look.panel, className)} {...props} />
}

export { Tabs, TabsList, TabsTab, TabsPanel }
