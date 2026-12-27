import { Checkbox } from "@/components/ui/checkbox"
import { Col } from "@/components/ui/layout"

export default function Example() {
  return (
    <Col gap={4}>
      <Checkbox defaultChecked>Checked</Checkbox>
      <Checkbox>Unchecked</Checkbox>
      <Checkbox checked="indeterminate">Some</Checkbox>
      <Checkbox defaultChecked disabled>Disabled</Checkbox>
    </Col>
  )
}
