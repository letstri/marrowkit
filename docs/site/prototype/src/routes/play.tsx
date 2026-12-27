import { Outlet, createFileRoute, useRouter } from "@tanstack/react-router"
import { useEffect } from "react"
import { Toaster, toast } from "@/components/ui/toaster"
import { CoreContext } from "@/marrow/react"
import type { Msg } from "@/marrow/types"
import { getCore } from "../play"

export const Route = createFileRoute("/play")({ component: Play })

/** The web app's shell: its core, what it does with an effect, and, when it is shown in the docs'
    frame, the door through which the page around it hears each message and sends its own. */
function Play() {
  const core = getCore()
  const router = useRouter()
  useEffect(() => {
    core.onEffect = (e) => { if (typeof e === "object" && "Toast" in e) toast.success(e.Toast.title) }
    const host = window.parent !== window ? (window.parent as unknown as { mkWeb?: { msg(m: Msg): void; path(p: string): void; ready(): void } }) : null
    let quiet = false
    const send = core.send
    core.send = (m: Msg) => { send(m); if (!quiet) host?.mkWeb?.msg(m) }
    const off = router.subscribe("onResolved", () => { if (!quiet) host?.mkWeb?.path(router.state.location.pathname); quiet = false })
    ;(window as unknown as { mk: unknown }).mk = {
      core,
      send: (m: Msg) => { quiet = true; send(m); quiet = false },
      go: (to: string) => { if (router.state.location.pathname !== to) { quiet = true; void router.navigate({ to }) } },
    }
    host?.mkWeb?.ready()
    return () => { off(); core.send = send }
  }, [core, router])
  return (
    <CoreContext value={core}>
      <Outlet />
      <Toaster />
    </CoreContext>
  )
}
