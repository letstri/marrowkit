import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({ component: Index })

function Index() {
  return (
    <main className="mk">
      <h1 className="mk">Tasks</h1>
      <p className="mk">The screens are not here yet.</p>
    </main>
  )
}
