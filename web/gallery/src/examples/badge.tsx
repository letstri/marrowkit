import { Badge } from "@/components/ui/badge"
import { Row } from "@/components/ui/layout"

export default function Example() {
  return (
    <Row gap={2} align="center" wrap>
      <Badge>Plain</Badge>
      <Badge variant="done">Done</Badge>
      <Badge variant="failed">Failed</Badge>
      <Badge variant="strong">Strong</Badge>
    </Row>
  )
}
