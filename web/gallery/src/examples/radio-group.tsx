import { useState } from "react"
import { Radio, RadioGroup } from "@/components/ui/radio-group"

export default function Example() {
  const [size, setSize] = useState("medium")
  return (
    <RadioGroup aria-label="Size" value={size} onValueChange={(v) => v && setSize(v)}>
      <Radio value="small">Small</Radio>
      <Radio value="medium">Medium</Radio>
      <Radio value="large">Large</Radio>
    </RadioGroup>
  )
}
