import { createFileRoute, notFound } from "@tanstack/react-router"
import { Page } from "@/components/ui/page"
import { useVm } from "@/marrow/react"
import type { Filter } from "@/marrow/types"
import { ListScreen } from "@/screens/screens"
import { useTasks } from "@/tasks"

const shows = new Map<string | undefined, Filter>([[undefined, "All"], ["open", "Open"], ["done", "Done"]])

export const Route = createFileRoute("/{-$show}")({
  beforeLoad: ({ params }) => { if (!shows.has(params.show)) throw notFound() },
  head: ({ params }) => ({ meta: [{ title: params.show ? `${shows.get(params.show)} tasks` : "Tasks" }] }),
  component: List,
})

function List() {
  const { show } = Route.useParams()
  useTasks()
  return <Page><ListScreen m={useVm((core) => core.list(shows.get(show)!))} /></Page>
}
