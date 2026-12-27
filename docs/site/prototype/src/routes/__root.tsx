import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router"
import { Preferences } from "@ui-sdk/react/preferences"
import { theme } from "../theme"
import "../site.css"

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { title: "MarrowKit" }, { name: "description", content: "One source in Blood becomes a native desktop app and a real web page." }],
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
        <Scripts />
      </body>
    </html>
  )
}
