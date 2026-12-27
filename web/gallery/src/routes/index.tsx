import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({ component: Index })

function Index() {
  return (
    <main className="mk">
      <h1 className="mk">MarrowKit</h1>
      <p className="mk">No component yet.</p>
    </main>
  )
}
