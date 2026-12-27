import { Checkbox as Base, CheckboxIndicator } from "@ui-sdk/react/checkbox"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const look = {
  root: "mk notch inline-flex min-h-(--mk-h-control) min-w-0 max-w-full pointer-coarse:min-w-(--mk-h-control) cursor-default select-none items-center gap-(--mk-space-4) py-1.5 ps-(--mk-space-3) pe-(--mk-space-4) font-mk text-(length:--mk-text-md) leading-4 text-mk-fg outline-offset-1 outline-mk-focus hover:[--mk-fill:var(--mk-color-accent)] active:[--mk-fill:var(--mk-color-selected)] has-focus-visible:outline has-data-disabled:opacity-(--mk-dim) has-data-disabled:[--mk-fill:transparent] forced-colors:border-0",
  box: "mk notch grid size-3.5 shrink-0 place-items-center outline-none [--mk-edge:var(--mk-color-muted)] [--mk-fill:var(--mk-color-input)] data-checked:[--mk-edge:var(--mk-color-fg)] data-checked:[--mk-fill:var(--mk-color-fg)] data-indeterminate:[--mk-edge:var(--mk-color-fg)] data-indeterminate:[--mk-fill:var(--mk-color-fg)]",
  mark: "mark-check text-mk-body data-indeterminate:mark-dash",
  label: "min-w-0 wrap-break-word empty:hidden",
}

/** A checkbox and its label, the whole row its target. With no children it needs an `aria-label`. */
function Checkbox({ className, children, ...props }: ComponentProps<typeof Base> & { className?: string; children?: ReactNode }) {
  return (
    <label className={cn(look.root, className)}>
      <Base className={look.box} {...props}><CheckboxIndicator className={look.mark} /></Base>
      <span className={look.label}>{children}</span>
    </label>
  )
}

export { Checkbox }
