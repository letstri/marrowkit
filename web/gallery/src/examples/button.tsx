import { Button } from "@/components/ui/button"
import { Col, Row } from "@/components/ui/layout"

export default function Example() {
  return (
    <Col gap={4}>
      <Row gap={2} align="center" wrap>
        <Button>Primary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
      </Row>
      <Row gap={2} align="center" wrap>
        <Button variant="destructive">Destructive</Button>
        <Button variant="outline" size="sm">Small</Button>
        <Button variant="outline" disabled>Disabled</Button>
      </Row>
    </Col>
  )
}
