import { Link, createFileRoute } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Page } from "@/components/ui/page"
import { Title } from "@/components/ui/title"

export const Route = createFileRoute("/item/$name")({ component: Screen })

function Screen() {
  const { name } = Route.useParams()
  const other = name === "milk" ? "bread" : "milk"
  return (
    <Page key={name}>
      <Title>{name}</Title>
      <Button variant="outline" render={<Link to="/item/$name" params={{ name: other }} />}>Next: {other}</Button>
      <Button variant="ghost" render={<Link to="/list/{-$show}" />}>Back to the list</Button>
    </Page>
  )
}
