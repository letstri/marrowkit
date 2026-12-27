import { RouterContextProvider, createMemoryHistory, createRootRoute, createRouter } from "@tanstack/react-router"
import { createIsomorphicFn } from "@tanstack/react-start"
import { renderToStaticMarkup } from "react-dom/server"
import { ListScreen } from "@example/screens"
import { Page } from "@/components/ui/page"
import data from "../.gen/specimen.json"

/** The web app's first screen before it runs: the example's own component, drawn as the page is built and
    never in a browser, which keeps the HTML it was sent. A picture that can be read:
    nothing in it acts, so it has no heading and no address of its own. */
export const poster = createIsomorphicFn().server(() => {
  const m = { show: "All" as const, rows: data.seed, draft: "", left: data.seed.filter((t) => !t.done).length, can_add: false, empty: "", ready: true }
  const router = createRouter({ basepath: "/play/tasks", history: createMemoryHistory({ initialEntries: ["/play/tasks/"] }), routeTree: createRootRoute(), context: { core: {} } as never })
  return renderToStaticMarkup(<RouterContextProvider router={router as never}><Page><ListScreen m={m} /></Page></RouterContextProvider>).replace(/ href="[^"]*"/g, "").replace(/(<\/?)(?:h1|main)\b/g, "$1div")
}).client(() => "")
