import { Col } from "@/components/ui/layout"
import { Progress } from "@/components/ui/progress"

export default function Example() {
  return (
    <Col gap={4}>
      <Progress aria-label="Uploading" value={0.4} />
      <Progress aria-label="Done" value={1} />
      <Progress aria-label="Working" value={null} />
    </Col>
  )
}
