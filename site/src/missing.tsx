import { Link } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"

/** What an address that leads to nothing shows; the host answers with it as 404.html. */
export function Missing() {
  return (
    <main className="missing" id="content">
      <h1>There is no page at this address.</h1>
      <p>Every page is in the list of the docs, and the search in the bar finds a component, a function or an error's words.</p>
      <Button variant="outline" render={<Link to={"/start/desktop" as string} />}>The docs</Button>
    </main>
  )
}
