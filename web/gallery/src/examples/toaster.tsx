import { Button } from "@/components/ui/button"
import { Row } from "@/components/ui/layout"
import { Toaster, toast } from "@/components/ui/toaster"

export default function Example() {
  return (
    <Row gap={2} align="center" wrap>
      <Button variant="outline" onClick={() => toast.success("Saved", { description: "A moment ago" })}>Save</Button>
      <Button variant="outline" onClick={() => toast.error("Not sent", { description: "The network is away." })}>Send</Button>
      <Toaster />
    </Row>
  )
}
