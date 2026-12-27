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

type Props = ComponentProps<typeof Base> & { className?: string; children?: ReactNode; variant?: keyof typeof look.variant; size?: keyof typeof look.size }

/** A button; a link that looks like one with `render={<Link to="..." />}`. An icon size needs an `aria-label`. */
function Button({ variant = "primary", size = "default", className, children, ...props }: Props) {
  return (
    <Base data-variant={variant} data-size={size} className={cn(look.root, look.variant[variant], look.size[size], className)} {...props}>
      <span className={look.spinner} />
      {children}
    </Base>
  )
}

export { Button }
