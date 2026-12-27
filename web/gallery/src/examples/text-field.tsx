import { Col } from "@/components/ui/layout"
import { TextField } from "@/components/ui/text-field"

export default function Example() {
  return (
    <Col gap={4}>
      <TextField aria-label="New task" placeholder="What needs doing?" />
      <TextField aria-label="Search" variant="filled" defaultValue="Something" clearLabel="Clear" />
    </Col>
  )
}
