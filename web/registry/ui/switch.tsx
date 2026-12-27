import { Switch as Base, SwitchThumb } from "@ui-sdk/react/switch"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const look = {
  root: "mk notch inline-flex min-h-(--mk-h-control) min-w-0 max-w-full cursor-default select-none items-center gap-(--mk-space-4) py-1.5 ps-(--mk-space-3) pe-(--mk-space-4) font-mk text-(length:--mk-text-md) leading-4 text-mk-fg outline-offset-1 outline-mk-focus hover:[--mk-fill:var(--mk-color-accent)] active:[--mk-fill:var(--mk-color-selected)] has-focus-visible:outline has-data-disabled:opacity-(--mk-dim) has-data-disabled:[--mk-fill:transparent] forced-colors:border-0",
  label: "min-w-0 wrap-break-word empty:hidden",
  track: "mk notch flex h-3.5 w-6.5 shrink-0 items-center p-0.5 outline-none [--mk-fill:var(--mk-color-selected)] data-checked:[--mk-fill:var(--mk-color-fg)] forced-colors:p-px",
  thumb: "size-2.5 bg-mk-muted transition-[translate] duration-(--mk-slide) ease-(--mk-ease-out) data-checked:translate-x-3 data-checked:bg-mk-body rtl:data-checked:-translate-x-3 forced-colors:bg-[CanvasText]! forced-colors:forced-color-adjust-none",
}

/** A switch and its label, the whole row its target. With no children it needs an `aria-label`. */
function Switch({ className, children, ...props }: ComponentProps<typeof Base> & { className?: string; children?: ReactNode }) {
  return (
    <label className={cn(look.root, className)}>
      <span className={look.label}>{children}</span>
      <Base className={look.track} {...props}><SwitchThumb className={look.thumb} /></Base>
    </label>
  )
}

export { Switch }
