import { createFileRoute } from "@tanstack/react-router"
import { Chrome } from "../chrome"

export const Route = createFileRoute("/$")({ component: Later })

/** The prototype has two pages; every other address of the map says so. */
function Later() {
  const { _splat } = Route.useParams()
  return (
    <Chrome at="docs">
      <div className="docs"><span /><main className="doc"><p className="crumb">Prototype</p><h1>/{_splat}</h1><p className="lead">This page is in the plan and not in the prototype.</p></main></div>
    </Chrome>
  )
}
