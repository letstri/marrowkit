import { createFileRoute } from "@tanstack/react-router"
import { Page } from "@/components/ui/page"
import { useVm } from "@/marrow/react"
import type { Filter } from "@/marrow/types"
import { ListScreen } from "../screens/screens"

export const Route = createFileRoute("/play/tasks/{-$show}")({ component: Screen })

const filters: Record<string, Filter> = { open: "Open", done: "Done" }

function Screen() {
  const { show } = Route.useParams()
  const m = useVm((core) => core.list(filters[show ?? ""] ?? "All"))
  return <Page><ListScreen m={m} /></Page>
}
