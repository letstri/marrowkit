import { createLocalStorage } from "@ui-sdk/core"
import { useEffect } from "react"
import { toast } from "@/components/ui/toaster"
import type { Core } from "@/marrow/core"
import { useCore } from "@/marrow/react"

const kept = createLocalStorage("marrowkit-tasks")
let served: Core | undefined

/** The tasks of this browser, read once the first screen that shows them is the server's no more. */
export function useTasks() {
  const core = useCore()
  useEffect(() => {
    if (served === core) return
    served = core
    keep(core)
  }, [core])
}

/** Reads the tasks into the core and does what it asks: what cannot be read is never written over. */
function keep(core: Core) {
  let safe = false
  const read = () => {
    const text = kept.get()
    try {
      core.send({ Loaded: { tasks: JSON.parse(text ?? "[]") } })
      safe = text !== null || kept.available()
      if (!safe) trouble("Nothing is saved here", "This browser keeps nothing for this page, so its tasks go when it closes.")
    } catch {
      safe = false
      core.send({ Loaded: { tasks: [] } })
      trouble("The saved tasks cannot be read", "They are left as they are, and nothing is saved over them: a task added now goes when this page closes.")
    }
  }
  core.onEffect = (effect) => {
    if ("Toast" in effect) toast.success(effect.Toast.title)
    else if (safe && !kept.set(JSON.stringify(effect.Save.tasks))) trouble("Not saved", "This browser has no more room for this page.")
  }
  read()
  // Another tab saved, or this page comes back from where it could not hear that one did.
  kept.subscribe(read)
  addEventListener("pageshow", (e) => { if (e.persisted) read() })
}

/** Said until it is dismissed, and once at a time. */
function trouble(title: string, description: string) {
  toast.error(title, { id: "tasks", description, duration: Infinity })
}
