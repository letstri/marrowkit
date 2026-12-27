import { Toast, ToastAction, ToastClose, ToastDescription, ToastRegion, ToastTitle, toast } from "@ui-sdk/react/toast"
import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// The newest is the lowest, and all of them show: the list is UI SDK's, one element inside the region.
const look = {
  root: "mk w-[calc(320px+2*var(--mk-space-8))] p-(--mk-space-8) *:flex *:flex-col-reverse *:gap-(--mk-space-4)",
  toast: "mk notch flex w-full select-none items-center gap-(--mk-space-4) py-(--mk-space-4) ps-(--mk-space-6) pe-(--mk-space-4) font-mk [--mk-edge:var(--mk-color-hairline)] [--mk-fill:var(--mk-color-input)] translate-x-(--toast-swipe-x) translate-y-(--toast-swipe-y) transition-[opacity,translate] duration-(--mk-fade) ease-(--mk-ease-out) data-starting-style:translate-y-(--mk-rise) data-starting-style:opacity-0 data-ending-style:opacity-0 data-swiping:transition-none",
  mark: { success: "mark-dot text-mk-done", error: "mark-failed text-mk-destructive" } as Record<string, string>,
  words: "mk min-w-0 flex-1",
  title: "mk wrap-break-word text-(length:--mk-text-md) leading-4.5 font-medium text-mk-fg",
  text: "mk wrap-break-word text-(length:--mk-text-sm) leading-4.5 text-mk-muted",
  x: "mark-x",
}

/** Where `toast("Saved")`, `toast.success` and `toast.error` show. Place it once, near the root. */
function Toaster({ className, ...props }: Omit<ComponentProps<typeof ToastRegion>, "children"> & { className?: string }) {
  return (
    <ToastRegion expanded className={cn(look.root, className)} {...props}>
      {(t) => (
        <Toast className={look.toast}>
          {look.mark[t.type] && <span className={look.mark[t.type]} />}
          <div className={look.words}>
            <ToastTitle className={look.title} />
            <ToastDescription className={look.text} />
          </div>
          <ToastAction render={<Button variant="outline" size="sm" />} />
          <ToastClose aria-label="Dismiss" render={<Button variant="ghost" size="icon-sm" />}><span className={look.x} /></ToastClose>
        </Toast>
      )}
    </ToastRegion>
  )
}

export { Toaster, toast }
