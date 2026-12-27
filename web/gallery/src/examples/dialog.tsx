import { Button } from "@/components/ui/button"
import { Confirm, Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger, confirm } from "@/components/ui/dialog"
import { Row } from "@/components/ui/layout"
import { TextField } from "@/components/ui/text-field"

export default function Example() {
  return (
    <Row gap={2} align="center" wrap>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Rename</DialogTrigger>
        <DialogContent title="Rename the note" description="Its links keep working.">
          <TextField aria-label="New name" defaultValue="Groceries" />
          <DialogActions>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Rename</DialogClose>
          </DialogActions>
        </DialogContent>
      </Dialog>
      <Button variant="destructive" onClick={() => void confirm({ title: "Delete the note?", text: "It cannot be brought back.", yes: "Delete", destructive: true })}>Delete</Button>
      <Confirm />
    </Row>
  )
}
