import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// The keyboard in a field shows as its caret and a stronger edge, never as a ring.
const look = {
  root: "mk notch flex w-full min-w-0 items-center font-mk text-mk-fg has-data-invalid:[--mk-edge:var(--mk-color-destructive)] has-data-disabled:opacity-(--mk-dim) forced-colors:has-focus-visible:outline-2",
  input: "mk h-full min-w-0 flex-1 px-(--mk-space-5) [text-align:inherit] text-ellipsis outline-none placeholder:text-mk-muted placeholder:opacity-100",
  clear: "mk me-1 grid size-(--mk-h-icon-sm) shrink-0 cursor-default place-items-center text-mk-muted hover:text-mk-fg",
  x: "mark-x",
  variant: {
    outline: "h-(--mk-h-row) text-(length:--mk-text-md) pointer-coarse:text-[16px] [--mk-edge:var(--mk-color-hairline)] [--mk-fill:var(--mk-color-input)] hover:[--mk-edge:var(--mk-color-hairline-hover)] focus-within:[--mk-edge:var(--mk-color-hairline-hover)]",
    filled: "h-(--mk-h-row) text-(length:--mk-text-md) pointer-coarse:text-[16px] [--mk-fill:var(--mk-color-accent)] hover:[--mk-edge:var(--mk-color-hairline)] focus-within:[--mk-edge:var(--mk-color-hairline)]",
    title: "h-(--mk-h-bar) text-center text-(length:--mk-text-h1) font-medium [--mk-fill:var(--mk-color-accent)] hover:[--mk-edge:var(--mk-color-hairline)] focus-within:[--mk-edge:var(--mk-color-hairline)]",
  },
}

type Props = ComponentProps<typeof Input> & { className?: string; variant?: keyof typeof look.variant; onEnter?: () => void; clearLabel?: string }

/** A line of text. Name it with `aria-label` or a Field; `clearLabel` adds a button that empties it. */
function TextField({ variant = "outline", className, onEnter, clearLabel, onKeyDown, ...props }: Props) {
  return (
    <InputGroup data-variant={variant} className={cn(look.root, look.variant[variant], className)}>
      <Input
        className={look.input}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          // The Enter that takes a word from an input method is not the field's (Safari tells it only by 229).
          if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229 && !e.defaultPrevented) onEnter?.()
        }}
        {...props}
      />
      {clearLabel && <InputClear className={look.clear} aria-label={clearLabel}><span className={look.x} /></InputClear>}
    </InputGroup>
  )
}

export { TextField }
