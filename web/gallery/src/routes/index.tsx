import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({ component: Index })

function Index() {
  return (
    <main className="p-4">
      <h1>MarrowKit</h1>
      <p>No component yet.</p>
    </main>
  )
}
