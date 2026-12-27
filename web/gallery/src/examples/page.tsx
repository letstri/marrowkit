import { Button } from "@/components/ui/button"
import { Item, List } from "@/components/ui/page"
import { Spacer } from "@/components/ui/layout"

// Page itself is the screen's <main>, so a document has one: here is the list it holds.
export default function Example() {
  return (
    <List aria-label="Letters">
      {["From the bank", "From the library"].map((t) => (
        <Item key={t}>{t}<Spacer /><Button variant="ghost" size="sm" aria-label={`Open ${t}`}>Open</Button></Item>
      ))}
    </List>
  )
}
