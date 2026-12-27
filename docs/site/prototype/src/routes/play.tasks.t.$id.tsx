import { createFileRoute } from "@tanstack/react-router"
import { Page } from "@/components/ui/page"
import { useVm } from "@/marrow/react"
import { OneScreen } from "../screens/screens"

export const Route = createFileRoute("/play/tasks/t/$id")({ component: Screen })

function Screen() {
  const { id } = Route.useParams()
  const m = useVm((core) => core.one(Number(id)))
  return <Page key={id}><OneScreen m={m} /></Page>
}
