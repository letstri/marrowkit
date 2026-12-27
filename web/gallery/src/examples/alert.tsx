import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <Alert variant="destructive" title="The file could not be saved" actions={<Button variant="outline" size="sm">Try again</Button>}>
      No space is left on the disk.
    </Alert>
  )
}
