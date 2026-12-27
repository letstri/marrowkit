import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({ component: Index })

function Index() {
  return (
    <main className="p-4">
      <h1>Tasks</h1>
      <p>The screens are not here yet.</p>
    </main>
  )
}
