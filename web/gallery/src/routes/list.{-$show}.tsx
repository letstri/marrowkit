import { Link, createFileRoute } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Row, Spacer } from "@/components/ui/layout"
import { Item, List, Page } from "@/components/ui/page"
import { TextField } from "@/components/ui/text-field"
import { Title } from "@/components/ui/title"

export const Route = createFileRoute("/list/{-$show}")({ component: Screen })

/** A whole screen as an app has it: a filter that is an address, and a list. */
function Screen() {
  const { show } = Route.useParams()
  return (
    <Page>
      <Title>Groceries</Title>
      <TextField placeholder="What is missing?" />
      <Row gap={1} align="center">
        {[undefined, "open", "done"].map((s) => (
          <Button key={s ?? "all"} variant="ghost" size="sm" chosen={s === show} render={<Link to="/list/{-$show}" params={{ show: s }} activeOptions={{ exact: true }} />}>{s ? s[0].toUpperCase() + s.slice(1) : "All"}</Button>
        ))}
        <Spacer />
        <Badge>2 left</Badge>
      </Row>
      <List aria-label="Groceries">
        {["milk", "bread"].map((name) => (
          <Item key={name}>
            <Checkbox>{name}</Checkbox>
            <Spacer />
            <Button variant="ghost" size="sm" aria-label={`Open ${name}`} render={<Link to="/item/$name" params={{ name }} />}>Open</Button>
          </Item>
        ))}
      </List>
    </Page>
  )
}
