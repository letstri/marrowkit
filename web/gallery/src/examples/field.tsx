import { Field } from "@/components/ui/field"
import { Col } from "@/components/ui/layout"
import { TextField } from "@/components/ui/text-field"

export default function Example() {
  return (
    <Col gap={6}>
      <Field label="Name" hint="As on your card"><TextField placeholder="Name" /></Field>
      <Field label="City" hint="Where you live" error="A city is needed"><TextField placeholder="City" /></Field>
    </Col>
  )
}
