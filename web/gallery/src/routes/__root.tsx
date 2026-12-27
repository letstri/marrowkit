import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router"
import "@/look.css"

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { title: "MarrowKit" }],
    links: [{ rel: "icon", href: "data:," }],
  }),
  component: Root,
})

function Root() {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body className="mk-page"><Outlet /><Scripts /></body>
    </html>
  )
}
