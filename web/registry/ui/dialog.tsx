import { AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, createConfirm } from "@ui-sdk/react/alert-dialog"
import { Dialog, DialogBackdrop, DialogClose, DialogContent as Content, DialogDescription, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import type { ComponentProps, ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const look = {
  backdrop: "fixed inset-0 bg-mk-shadow/60 transition-opacity duration-(--mk-fade) ease-(--mk-ease-out) data-starting-style:opacity-0 data-ending-style:opacity-0 mk-keyed:transition-none",
  root: "mk notch fixed inset-0 m-auto flex h-fit max-h-[calc(100dvh-2*var(--mk-space-8))] w-90 max-w-[calc(100vw-2*var(--mk-space-8))] flex-col overflow-visible font-mk text-mk-fg outline-none [--mk-edge:var(--mk-color-hairline)] [--mk-fill:var(--mk-color-input)] transition-[opacity,translate] duration-(--mk-fade) ease-(--mk-ease-out) data-starting-style:translate-y-(--mk-rise) data-starting-style:opacity-0 data-ending-style:opacity-0 mk-keyed:transition-none",
  body: "mk flex min-h-0 flex-col gap-(--mk-space-4) overflow-y-auto p-(--mk-space-8)",
  title: "mk wrap-break-word text-(length:--mk-text-h3) leading-5 font-medium",
  text: "mk wrap-break-word text-(length:--mk-text-md) leading-4.5 text-mk-muted",
  actions: "mk flex flex-wrap justify-end gap-(--mk-space-4) pt-(--mk-space-4)",
}

/** The dialog's card over the dimmed page: its title, what it means, then its children. */
function DialogContent({ title, description, className, children, ...props }: Omit<ComponentProps<typeof Content>, "title" | "children"> & { className?: string; title: ReactNode; description?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <DialogBackdrop className={look.backdrop} />
      <Content className={cn(look.root, className)} {...props}>
        <div className={look.body}>
          <DialogTitle className={look.title}>{title}</DialogTitle>
          {description && <DialogDescription className={look.text}>{description}</DialogDescription>}
          {children}
        </div>
      </Content>
    </>
  )
}

/** The dialog's buttons, at its foot, the one that goes on last. */
function DialogActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="dialog-actions" className={cn(look.actions, className)} {...props} />
}

type Question = { title: ReactNode; text?: ReactNode; yes?: ReactNode; no?: ReactNode; destructive?: boolean }

/** Asks before something that cannot be taken back: `if (await confirm({ title: "Delete it?", yes: "Delete", destructive: true }))`. */
const confirm = createConfirm<Question>()

/** Where `confirm` asks. Place it once, near the root. The keyboard lands on `no`. */
function Confirm() {
  return (
    <AlertDialog controller={confirm.controller}>
      <AlertDialogBackdrop className={look.backdrop} />
      <AlertDialogContent<Question> className={look.root}>
        {({ payload: q }) => (
          <div className={look.body}>
            <AlertDialogTitle className={look.title}>{q?.title}</AlertDialogTitle>
            {q?.text && <AlertDialogDescription className={look.text}>{q.text}</AlertDialogDescription>}
            <DialogActions>
              <AlertDialogClose render={<Button variant="outline" />}>{q?.no ?? "Cancel"}</AlertDialogClose>
              <AlertDialogClose value="confirm" render={<Button variant={q?.destructive ? "destructive" : "primary"} />}>{q?.yes ?? "OK"}</AlertDialogClose>
            </DialogActions>
          </div>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { Dialog, DialogTrigger, DialogContent, DialogActions, DialogClose, Confirm, confirm }
