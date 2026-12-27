import { Menu, MenuContent as Content, MenuContextTrigger, MenuGroup, MenuGroupLabel as Label, MenuItem as Item, MenuSeparator as Separator, MenuTrigger } from "@ui-sdk/react/menu"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const look = {
  root: "mk notch flex max-h-(--available-height) min-w-40 max-w-[min(20rem,var(--available-width))] flex-col overflow-visible font-mk text-mk-fg outline-none [--mk-edge:var(--mk-color-hairline)] [--mk-fill:var(--mk-color-input)] transition-[opacity,translate] duration-(--mk-fade) ease-(--mk-ease-out) data-starting-style:translate-y-(--mk-rise) data-starting-style:opacity-0 data-ending-style:opacity-0 mk-keyed:translate-none! mk-keyed:opacity-100! mk-keyed:transition-none",
  rows: "mk min-h-0 overflow-y-auto p-1.25",
  shadow: "drop",
  item: "mk notch flex min-h-(--mk-h-row) cursor-default select-none items-center gap-(--mk-space-4) px-(--mk-space-5) py-1 text-(length:--mk-text-md) leading-4 outline-none data-destructive:text-mk-destructive data-disabled:opacity-(--mk-dim) data-highlighted:[--mk-fill:var(--mk-color-accent)] in-data-[modality=keyboard]:data-highlighted:dither in-data-[modality=keyboard]:data-highlighted:[--mk-fill:transparent] active:[--mk-fill:var(--mk-color-selected)] forced-colors:border-0 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2 *:data-[slot=menu-shortcut]:shrink-0 *:data-[slot=menu-shortcut]:ps-(--mk-space-4) *:data-[slot=menu-shortcut]:text-(length:--mk-text-sm) *:data-[slot=menu-shortcut]:text-mk-muted",
  words: "min-w-0 flex-1 wrap-break-word",
  label: "mk flex min-h-(--mk-h-sm) items-center px-(--mk-space-5) text-(length:--mk-text-sm) text-mk-muted",
  separator: "mk my-1 h-px bg-mk-hairline forced-colors:bg-[CanvasText]",
}

/** The menu's card, beside its button or at the pointer of its context trigger. */
function MenuContent({ sideOffset = 6, className, children, ...props }: Omit<ComponentProps<typeof Content>, "children"> & { className?: string; children?: ReactNode }) {
  return (
    <Content sideOffset={sideOffset} className={cn(look.root, className)} {...props}>
      <div className={look.rows}>{children}</div>
      <span className={look.shadow} />
    </Content>
  )
}

/** An action: `onSelect` runs as it is taken. `shortcut` ("mod+k") shows at the row's end; the key itself is the app's to bind. */
function MenuItem({ className, children, ...props }: ComponentProps<typeof Item> & { className?: string; children?: ReactNode }) {
  return <Item className={cn(look.item, className)} {...props}><span className={look.words}>{children}</span></Item>
}

function MenuGroupLabel({ className, ...props }: ComponentProps<typeof Label> & { className?: string }) {
  return <Label className={cn(look.label, className)} {...props} />
}

function MenuSeparator({ className, ...props }: ComponentProps<typeof Separator> & { className?: string }) {
  return <Separator className={cn(look.separator, className)} {...props} />
}

export { Menu, MenuTrigger, MenuContextTrigger, MenuContent, MenuItem, MenuGroup, MenuGroupLabel, MenuSeparator }
