import { Button as Base } from "@ui-sdk/react/button"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"
import "./button.css"

// The kit's button with its look written by hand, in button.css. The rest of the file is the registry's.
const look = {
  root: "my-button",
  spinner: "spinner",
  variant: { primary: "", outline: "", ghost: "", destructive: "" },
  size: { default: "", sm: "", icon: "", "icon-sm": "" },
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
