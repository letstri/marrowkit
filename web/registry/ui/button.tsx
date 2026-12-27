import { Button as Base } from "@ui-sdk/react/button"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

// The look, and only the look. Swap this object and nothing below changes.
const look = {
  root: "mk notch inline-flex max-w-full shrink-0 cursor-default select-none items-center justify-center gap-(--mk-space-3) wrap-anywhere text-center font-mk text-(length:--mk-text-sm) leading-4 font-medium data-disabled:text-mk-muted data-disabled:opacity-(--mk-dim) data-disabled:[--mk-fill:transparent] forced-colors:data-chosen:border-2 forced-colors:data-chosen:border-[Highlight]",
  spinner: "spinner hidden in-data-pending:inline-block",
  variant: {
    primary: "text-mk-button-fg [--mk-fill:var(--mk-color-button)] hover:[--mk-fill:var(--mk-color-button-hover)] active:[--mk-fill:var(--mk-color-button-press)] data-disabled:[--mk-edge:var(--mk-color-hairline)]",
    outline: "text-mk-fg [--mk-edge:var(--mk-color-hairline-hover)] hover:[--mk-fill:var(--mk-color-accent)] active:[--mk-fill:var(--mk-color-selected)] aria-expanded:[--mk-fill:var(--mk-color-selected)] data-chosen:[--mk-fill:var(--mk-color-selected)] data-disabled:[--mk-edge:var(--mk-color-hairline)]",
    ghost: "text-mk-muted hover:text-mk-fg hover:[--mk-fill:var(--mk-color-accent)] active:[--mk-fill:var(--mk-color-selected)] aria-expanded:text-mk-fg data-chosen:text-mk-fg aria-expanded:[--mk-fill:var(--mk-color-selected)] data-chosen:[--mk-fill:var(--mk-color-selected)]",
    destructive: "text-mk-destructive data-chosen:[--mk-fill:var(--mk-color-selected)] [--mk-edge:var(--mk-color-hairline-hover)] hover:[--mk-fill:var(--mk-color-accent)] active:[--mk-fill:var(--mk-color-selected)] data-disabled:[--mk-edge:var(--mk-color-hairline)]",
  },
  // A press drops the label one cell: the padding moves, the box does not.
  size: {
    default: "min-h-(--mk-h-control) px-(--mk-space-5) py-1 active:pt-1.25 active:pb-0.75",
    sm: "min-h-(--mk-h-sm) px-(--mk-space-4) py-1 active:pt-1.25 active:pb-0.75",
    icon: "size-(--mk-h-control) active:pt-0.5",
    "icon-sm": "size-(--mk-h-icon-sm) active:pt-0.5",
  },
}

// Firefox gives a button back, after a reload, the `disabled` it had before, and React then finds not what the server sent.
const asSent = { autoComplete: "off" }

type Props = ComponentProps<typeof Base> & { className?: string; children?: ReactNode; variant?: keyof typeof look.variant; size?: keyof typeof look.size; chosen?: boolean }

/** A button; a link that looks like one with `render={<Link to="..." />}`. An icon size needs an `aria-label`.
    `chosen` is for one of several side by side: a button is heard as pressed or not, a link as the current page.
    `pending` while the work runs: it shows the spinner, keeps its place and takes no press. */
function Button({ variant = "primary", size = "default", chosen, className, children, ...props }: Props) {
  return (
    <Base
      data-variant={variant}
      data-size={size}
      data-chosen={chosen || undefined}
      {...(props.render ? { "aria-current": chosen ? "page" : undefined } : { "aria-pressed": chosen, ...asSent })}
      className={cn(look.root, look.variant[variant], look.size[size], className)}
      {...props}
    >
      <span className={look.spinner} />
      {children}
    </Base>
  )
}

export { Button }
