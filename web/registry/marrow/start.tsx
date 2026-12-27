import { StartClient } from "@tanstack/react-start/client"
import { StrictMode, startTransition } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { loadCore } from "@/marrow/core"

/** Starts the page the server sent, once its core is in. It is all there to read meanwhile, and its links
    work. A core that does not come is said over the page, with a way to ask for it again. */
export async function start() {
  try {
    await loadCore()
    startTransition(() => { hydrateRoot(document, <StrictMode><StartClient /></StrictMode>) })
  } catch {
    // The page starts anew once the core is here: React hears no events on a document that another root was in.
    const again = () => loadCore().then(() => location.reload(), () => {})
    createRoot(document.body.insertBefore(document.createElement("div"), document.body.firstChild)).render(
      <Alert variant="destructive" title="This page did not load whole" actions={<Button variant="outline" size="sm" onClick={again}>Try again</Button>}>
        It can be read, but nothing in it can be changed yet.
      </Alert>,
    )
  }
}
