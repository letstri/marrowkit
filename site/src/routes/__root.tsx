import { HeadContent, Outlet, Scripts, createRootRoute, useRouterState } from "@tanstack/react-router"
import { Preferences } from "@ui-sdk/react/preferences"
import { useEffect } from "react"
import { Bar, Foot } from "../chrome"
import { count } from "../count"
import { early } from "../early"
import { Missing } from "../missing"
import { at } from "../pages"
import { theme } from "../../look/theme"
import "../site.css"

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { name: "color-scheme", content: "light dark" }],
    links: [{ rel: "icon", type: "image/svg+xml", href: at("/icon.svg") }],
  }),
  component: Root,
  notFoundComponent: Missing,
})

function Root() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  useEffect(() => count(path), [path])
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: early }} /><HeadContent /></head>
      <body>
        <Preferences preferences={[theme]}>
          <a className="skip" href="#content">Skip to the page</a>
          <Bar path={path} />
          <Outlet />
          <Foot path={path} />
        </Preferences>
        <Scripts />
      </body>
    </html>
  )
}