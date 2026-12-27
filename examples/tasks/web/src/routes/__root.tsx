import { HeadContent, Link, Outlet, Scripts, createRootRouteWithContext } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Page } from "@/components/ui/page"
import { Title } from "@/components/ui/title"
import { Toaster } from "@/components/ui/toaster"
import type { Core } from "@/marrow/core"
import "@/app.css"

export const Route = createRootRouteWithContext<{ core: Core }>()({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { title: "Tasks" }],
    links: [{ rel: "icon", href: "data:," }],
  }),
  component: Root,
  notFoundComponent: () => <Missing title="There is no page at this address" />,
})

function Root() {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body className="mk-page"><Outlet /><Toaster /><Scripts /></body>
    </html>
  )
}

/** What an address that leads to nothing shows. */
export function Missing({ title }: { title: string }) {
  return (
    <Page>
      <Title>{title}</Title>
      <Button variant="outline" className="self-start" render={<Link to="/{-$show}" />}>All tasks</Button>
    </Page>
  )
}
