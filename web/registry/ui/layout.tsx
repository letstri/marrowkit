import type { ComponentProps, ElementType } from "react"
import { cn } from "@/lib/utils"

// Rows, columns and the room between: the kit's v.row, v.col and v.spacer, and their defaults. A box
// is as wide as it can be, its children at the start. A gap is the kit's SPACE_n by its number.
const look = {
  row: "mk flex min-w-0 list-none",
  col: "mk flex min-w-0 flex-col list-none",
  spacer: "flex-1",
  wrap: "flex-wrap",
  // In a row a box takes what its neighbours leave; anywhere else, the whole width.
  fill: "w-full [[data-slot=row]>&]:w-auto [[data-slot=row]>&]:flex-1",
  hug: "w-fit max-w-full",
  gap: { 1: "gap-(--mk-space-1)", 2: "gap-(--mk-space-2)", 3: "gap-(--mk-space-3)", 4: "gap-(--mk-space-4)", 5: "gap-(--mk-space-5)", 6: "gap-(--mk-space-6)", 8: "gap-(--mk-space-8)", 12: "gap-(--mk-space-12)" },
  align: { start: "items-start", center: "items-center", end: "items-end", baseline: "items-baseline" },
}

type Props = ComponentProps<"div"> & { as?: ElementType; gap?: keyof typeof look.gap; align?: keyof typeof look.align; fill?: boolean; wrap?: boolean }

function Box({ kind, as: Tag = "div", gap, align = "start", fill = true, wrap, className, ...props }: Props & { kind: "row" | "col" }) {
  return (
    <Tag
      data-slot={kind}
      // Safari takes a list with no markers for no list unless it is told.
      role={Tag === "ul" || Tag === "ol" ? "list" : undefined}
      className={cn(look[kind], gap && look.gap[gap], look.align[align], fill ? look.fill : look.hug, wrap && look.wrap, className)}
      {...props}
    />
  )
}

function Row(props: Props) {
  return <Box kind="row" {...props} />
}

function Col(props: Props) {
  return <Box kind="col" {...props} />
}

/** Takes the room its neighbours leave. */
function Spacer() {
  return <span data-slot="spacer" className={look.spacer} />
}

export { Row, Col, Spacer }
