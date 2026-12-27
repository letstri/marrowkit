import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Col, Row, Spacer } from "@/components/ui/layout"

export default function Example() {
  return (
    <Col as="ul" gap={1}>
      {["Milk", "Bread"].map((t) => (
        <Row as="li" key={t} gap={2} align="center">
          <Checkbox>{t}</Checkbox>
          <Spacer />
          <Button variant="ghost" size="sm" aria-label={`Open ${t}`}>Open</Button>
        </Row>
      ))}
    </Col>
  )
}
