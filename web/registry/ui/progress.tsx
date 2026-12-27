import { Progress as Base, ProgressIndicator, ProgressTrack } from "@ui-sdk/react/progress"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// The bar fills in whole cells, a few steps to a new reading; with no share known a band marches along it.
const look = {
  root: "mk w-full",
  track: "mk h-1 overflow-hidden bg-mk-selected forced-colors:outline",
  bar: "h-full bg-mk-fg text-mk-fg transition-[width] duration-[calc(var(--mk-step)*var(--mk-fill-steps))] ease-[steps(4)] not-data-indeterminate:w-[round(up,var(--progress-value),var(--mk-field-cell))]! data-indeterminate:march data-indeterminate:w-full rtl:data-indeterminate:-scale-x-100 forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none",
}

/** How far a task is: `value` from 0 to 1 (or to `max`), null while no one knows. It needs an `aria-label`. */
function Progress({ max = 1, className, ...props }: Omit<ComponentProps<typeof Base>, "children"> & { className?: string }) {
  return (
    <Base max={max} className={cn(look.root, className)} {...props}>
      <ProgressTrack className={look.track}><ProgressIndicator className={look.bar} /></ProgressTrack>
    </Base>
  )
}

export { Progress }
