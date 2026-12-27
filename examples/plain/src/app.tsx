import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Confirm, confirm } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Col, Row } from "@/components/ui/layout"
import { Switch } from "@/components/ui/switch"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toaster"

export function App() {
  const [name, setName] = useState("Groceries")

  async function remove() {
    if (await confirm({ title: "Delete the note?", text: "It cannot be brought back.", yes: "Delete", destructive: true })) toast("Deleted")
  }

  return (
    <main>
      <h1>Notes</h1>
      <p>This heading, this paragraph and the first button are the browser's own: the kit styles nothing it did not make.</p>
      <p><button type="button">A plain button</button></p>
      <Col gap={5}>
        <Field label="Name" error={name ? undefined : "A note needs a name"}>
          <TextField value={name} onValueChange={setName} />
        </Field>
        <Switch className="wide" defaultChecked>Keep a copy on this device</Switch>
        <Row gap={4}>
          <Button disabled={!name} onClick={() => void toast.success("Saved")}>Save</Button>
          <Button variant="outline" onClick={() => setName("")}>Clear</Button>
          <Button variant="destructive" size="sm" onClick={() => void remove()}>Delete…</Button>
        </Row>
      </Col>
      <Confirm />
      <Toaster />
    </main>
  )
}
