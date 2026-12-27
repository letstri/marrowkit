import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"

export default function Example() {
  return <EmptyState mark={<span className="mark-folder" />} title="Nothing here" action={<Button variant="outline">Add one</Button>}>An empty state says what would be here.</EmptyState>
}
