import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "./cn"

// shadcn's button, in the look: the notched corner, one height for a size, colour for the one main action alone.
const buttonVariants = cva(
  "notch no-underline inline-flex shrink-0 cursor-default items-center justify-center text-xs font-medium whitespace-nowrap transition-colors outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "paper-primary text-primary-foreground hover:paper-primary-hover",
        outline: "edge-border-strong paper-card text-foreground hover:paper-secondary",
        secondary: "paper-secondary text-secondary-foreground hover:edge-border-strong",
        ghost: "text-muted-foreground hover:text-foreground hover:paper-accent aria-expanded:text-foreground aria-expanded:paper-accent",
        link: "text-foreground underline underline-offset-4",
      },
      size: {
        default: "h-7 gap-1.5 px-3 pointer-coarse:h-10",
        lg: "h-8 gap-2 px-3.5 pointer-coarse:h-11",
        icon: "size-7 pointer-coarse:size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({ className, variant = "default", size = "default", ...props }: ComponentProps<typeof ButtonPrimitive> & VariantProps<typeof buttonVariants>) {
  return <ButtonPrimitive className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
