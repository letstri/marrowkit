import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const look = { root: "mk min-w-0 wrap-break-word outline-none font-mk text-(length:--mk-text-h1) leading-6.5 font-medium text-mk-fg" }

/** The screen's title. It takes focus from the app alone: the router puts the keyboard here as a screen opens. */
function Title({ className, ...props }: ComponentProps<"h1">) {
  return <h1 tabIndex={-1} data-slot="title" className={cn(look.root, className)} {...props} />
}

export { Title }
