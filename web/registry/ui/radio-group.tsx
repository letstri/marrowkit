import { Radio as RadioBase, RadioGroup as Base, RadioIndicator } from "@ui-sdk/react/radio"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const look = {
  root: "mk flex max-w-full flex-col items-start",
  radio: "mk notch inline-flex min-h-(--mk-h-control) min-w-0 max-w-full pointer-coarse:min-w-(--mk-h-control) cursor-default select-none items-center gap-(--mk-space-4) py-1.5 ps-(--mk-space-3) pe-(--mk-space-4) font-mk text-(length:--mk-text-md) leading-4 text-mk-fg outline-offset-1 outline-mk-focus hover:[--mk-fill:var(--mk-color-accent)] active:[--mk-fill:var(--mk-color-selected)] has-focus-visible:outline has-data-disabled:opacity-(--mk-dim) has-data-disabled:[--mk-fill:transparent] forced-colors:border-0",
  box: "mk notch grid size-3.5 shrink-0 place-items-center outline-none [--mk-edge:var(--mk-color-muted)] [--mk-fill:var(--mk-color-input)] data-checked:[--mk-edge:var(--mk-color-fg)]",
  mark: "size-1.5 bg-mk-fg forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none",
  label: "min-w-0 wrap-break-word empty:hidden",
}

/** One choice of several, one Tab stop with the arrows inside it. Name it with `aria-label` or a Field. */
function RadioGroup<T extends string = string>({ className, ...props }: ComponentProps<typeof Base<T>> & { className?: string }) {
  return <Base<T> className={cn(look.root, className)} {...props} />
}

/** A choice and its label, the whole row its target. */
function Radio({ className, children, ...props }: ComponentProps<typeof RadioBase> & { className?: string; children?: ReactNode }) {
  return (
    <label className={cn(look.radio, className)}>
      <RadioBase className={look.box} {...props}><RadioIndicator className={look.mark} /></RadioBase>
      <span className={look.label}>{children}</span>
    </label>
  )
}

export { RadioGroup, Radio }
