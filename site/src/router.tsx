import { createRouter } from "@tanstack/react-router"
import { routeTree } from "../.tanstack/routeTree.gen"
import { site, there } from "./pages"

/** An address that is no page's is /404's in the browser too, since the host answers it with that page's file. */
const known = ({ url }: { url: URL }) => {
  if (!there(url.pathname.replace(/(.)\/$/, "$1"))) url.pathname = "/404"
  return url
}

export function getRouter() {
  return createRouter({ routeTree, basepath: site.base || "/", scrollRestoration: true, rewrite: { input: known }, defaultPreload: "intent" })
}

declare module "@tanstack/react-router" {
  interface Register { router: ReturnType<typeof getRouter> }
}