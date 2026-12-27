import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const look = {
  root: "mk flex w-full flex-col items-center justify-center gap-(--mk-space-4) p-(--mk-space-12) text-center font-mk",
  mark: "mk flex text-mk-muted [zoom:4]",
  title: "mk max-w-full wrap-break-word text-(length:--mk-text-h3) leading-5 font-medium text-mk-fg",
  text: "mk max-w-full wrap-break-word text-(length:--mk-text-md) leading-4.5 text-mk-muted",
}

type Props = Omit<ComponentProps<"div">, "title"> & { title: ReactNode; mark?: ReactNode; action?: ReactNode }

/** A page with nothing in it yet: a pixel `mark` drawn large, what is missing, what brings it (its children) and the one button that does. */
function EmptyState({ title, mark, action, className, children, ...props }: Props) {
  return (
    <div data-slot="empty-state" className={cn(look.root, className)} {...props}>
      {mark && <div className={look.mark}>{mark}</div>}
      <p className={look.title}>{title}</p>
      {children && <p className={look.text}>{children}</p>}
      {action}
    </div>
  )
}

export { EmptyState }
