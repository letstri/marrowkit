import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const look = {
  root: "mk notch inline-block h-4.5 max-w-40 shrink-0 truncate px-(--mk-space-3) font-mk text-(length:--mk-text-xs) leading-4.5 font-medium empty:hidden forced-colors:leading-4",
  variant: {
    plain: "text-mk-muted [--mk-fill:var(--mk-color-accent)]",
    done: "text-mk-done [--mk-edge:var(--mk-color-done)]",
    failed: "text-mk-destructive [--mk-edge:var(--mk-color-destructive)]",
    strong: "text-mk-body [--mk-fill:var(--mk-color-fg)]",
  },
}

/** One or two words about a thing, never a control. */
function Badge({ variant = "plain", className, ...props }: ComponentProps<"span"> & { variant?: keyof typeof look.variant }) {
  return <span data-slot="badge" data-variant={variant} className={cn(look.root, look.variant[variant], className)} {...props} />
}

export { Badge }
