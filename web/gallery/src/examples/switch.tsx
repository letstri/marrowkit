import { Col } from "@/components/ui/layout"
import { Switch } from "@/components/ui/switch"

export default function Example() {
  return (
    <Col gap={4}>
      <Switch defaultChecked>On</Switch>
      <Switch>Off</Switch>
      <Switch defaultChecked disabled>Disabled</Switch>
    </Col>
  )
}
