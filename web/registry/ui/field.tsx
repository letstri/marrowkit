import { Field as Base, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

// The line under the control keeps its room, so an error moves nothing.
const look = {
  root: "mk flex w-full min-w-0 flex-col gap-(--mk-space-2) font-mk leading-4",
  label: "mk max-w-full self-start wrap-break-word text-(length:--mk-text-sm) font-medium text-mk-fg",
  under: "mk min-h-4 wrap-break-word text-(length:--mk-text-xs)",
  hint: "mk text-mk-muted data-invalid:hidden",
  error: "mk text-mk-destructive",
}

type Props = ComponentProps<typeof Base> & { className?: string; children?: ReactNode; label: ReactNode; hint?: ReactNode; error?: ReactNode }

/** A control with its label over it and a line under it: the hint, or what is wrong (`error`, or the browser's own words after a submit). */
function Field({ label, hint, error, className, children, ...props }: Props) {
  return (
    <Base invalid={!!error || undefined} className={cn(look.root, className)} {...props}>
      <FieldLabel className={look.label}>{label}</FieldLabel>
      {children}
      <div className={look.under} aria-live="polite">
        {hint && <FieldDescription className={look.hint}>{hint}</FieldDescription>}
        <FieldError className={look.error}>{error || undefined}</FieldError>
      </div>
    </Base>
  )
}

export { Field }
