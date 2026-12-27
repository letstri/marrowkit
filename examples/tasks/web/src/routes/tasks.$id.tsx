import { createFileRoute, notFound } from "@tanstack/react-router"
import { Page } from "@/components/ui/page"
import { Title } from "@/components/ui/title"
import { useVm } from "@/marrow/react"
import { OneScreen } from "@/screens/screens"
import { useTasks } from "@/tasks"
import { Missing } from "./__root"

export const Route = createFileRoute("/tasks/$id")({
  params: { parse: ({ id }) => ({ id: /^[1-9]\d{0,14}$/.test(id) ? Number(id) : 0 }), stringify: ({ id }) => ({ id: String(id) }) },
  beforeLoad: ({ params }) => { if (!params.id) throw notFound() },
  head: ({ params }) => ({ meta: [{ title: `Task ${params.id}` }] }),
  component: One,
})

function One() {
  const { id } = Route.useParams()
  useTasks()
  const m = useVm((core) => core.one(id))
  if (m.ready && !m.found) return <Missing title={`There is no task ${id} in this browser`} />
  return <Page key={id}>{m.ready ? <OneScreen m={m} /> : <Title>Task {id}</Title>}</Page>
}
