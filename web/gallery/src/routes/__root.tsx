import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router"
import { Preferences } from "@ui-sdk/react/preferences"
import { Confirm } from "@/components/ui/dialog"
import { Toaster } from "@/components/ui/toaster"
import { theme } from "../theme"
import "@/look.css"
import "../page.css"

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { title: "MarrowKit" }],
    links: [{ rel: "icon", href: "data:," }],
  }),
  component: Root,
})

function Root() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><HeadContent /></head>
      <body className="mk-page">
        <Preferences preferences={[theme]}><Outlet /></Preferences>
        <Confirm />
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}
