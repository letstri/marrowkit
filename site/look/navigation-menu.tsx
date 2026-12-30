import * as Primitive from "@ui-sdk/react/navigation-menu"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "./cn"
import { Mark } from "./marks"

// shadcn's Navigation Menu on UI SDK, taken by its CLI and put in the look: its classes are look.css's, since the panel's
// movement is said there in one place. One panel holds whichever door is open, takes its size and slides to it.

function NavigationMenu({ className, children, align = "start", ...props }: Omit<ComponentProps<typeof Primitive.NavigationMenu>, "children"> & { children?: ReactNode } & Pick<ComponentProps<typeof Primitive.NavigationMenuViewport>, "align">) {
  return (
    <Primitive.NavigationMenu className={cn("relative flex items-center", className)} {...props}>
      {children}
      <Primitive.NavigationMenuViewport side="bottom" sideOffset={10} align={align} collisionPadding={16} className="menu-panel" />
    </Primitive.NavigationMenu>
  )
}

function NavigationMenuList({ className, ...props }: ComponentProps<typeof Primitive.NavigationMenuList>) {
  return <Primitive.NavigationMenuList className={cn("m-0 flex list-none items-center gap-0.5 p-0", className)} {...props} />
}

function NavigationMenuItem({ className, ...props }: ComponentProps<typeof Primitive.NavigationMenuItem>) {
  return <Primitive.NavigationMenuItem className={cn("relative", className)} {...props} />
}

function NavigationMenuTrigger({ className, children, ...props }: Omit<ComponentProps<typeof Primitive.NavigationMenuTrigger>, "children"> & { children?: ReactNode }) {
  return (
    <Primitive.NavigationMenuTrigger className={cn("bar-door", className)} {...props}>
      {children}<Mark name="chevron" size={10} className="chev" />
    </Primitive.NavigationMenuTrigger>
  )
}

function NavigationMenuContent({ className, ...props }: ComponentProps<typeof Primitive.NavigationMenuContent>) {
  return <Primitive.NavigationMenuContent className={cn("menu-content", className)} {...props} />
}

function NavigationMenuLink({ className, ...props }: ComponentProps<typeof Primitive.NavigationMenuLink>) {
  return <Primitive.NavigationMenuLink className={cn("menu-link", className)} {...props} />
}

export { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger }
