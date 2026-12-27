import { createRouter } from "@tanstack/react-router"
import { Core, loadCore } from "@/marrow/core"
import { routeTree } from "../.tanstack/routeTree.gen"

/** A router and the core it shows: one of each a page, and on the server one of each a request. */
export async function getRouter() {
  await loadCore()
  return createRouter({ routeTree, context: { core: new Core() }, scrollRestoration: true })
}

declare module "@tanstack/react-router" {
  interface Register { router: Awaited<ReturnType<typeof getRouter>> }
}
