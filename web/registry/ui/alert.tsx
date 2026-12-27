import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const look = {
  root: "mk notch flex w-full min-w-0 gap-(--mk-space-5) p-(--mk-space-6) font-mk [--mk-edge:var(--mk-color-hairline)] [--mk-fill:var(--mk-color-input)]",
  icon: "grid size-4 shrink-0 place-items-center",
  variant: { default: "mark-info text-mk-muted", destructive: "mark-failed text-mk-destructive" },
  body: "mk flex min-w-0 flex-1 flex-col gap-(--mk-space-2)",
  title: "mk wrap-break-word text-(length:--mk-text-md) leading-4.5 font-medium text-mk-fg",
  detail: "mk wrap-anywhere font-mk-mono text-(length:--mk-text-sm) leading-4.5 whitespace-pre-wrap text-mk-muted",
  actions: "mk flex flex-wrap gap-(--mk-space-4) pt-(--mk-space-3)",
}

type Props = Omit<ComponentProps<"div">, "title"> & { variant?: keyof typeof look.variant; title: ReactNode; actions?: ReactNode }

/** What happened, where it happened: the plain cause, its detail (the children) and what can be done. A failure is said at once, the rest when there is a pause. */
function Alert({ variant = "default", title, actions, className, children, ...props }: Props) {
  return (
    <div role={variant === "destructive" ? "alert" : "status"} data-slot="alert" data-variant={variant} className={cn(look.root, className)} {...props}>
      <span className={look.icon}><span className={look.variant[variant]} /></span>
      <div className={look.body}>
        <p className={look.title}>{title}</p>
        {children && <p className={look.detail}>{children}</p>}
        {actions && <div className={look.actions}>{actions}</div>}
      </div>
    </div>
  )
}

export { Alert }
