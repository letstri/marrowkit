import { useRouter } from "@tanstack/react-router"
import { useSyncExternalStore } from "react"
import type { Core } from "@/marrow/core"

/** The app's core: the one in the router's context. */
export function useCore() {
  return (useRouter().options.context as { core: Core }).core
}

/** A view model, read anew after every message: `useVm((core) => core.list("All"))`. */
export function useVm<T>(read: (core: Core) => T): T {
  const core = useCore()
  return useSyncExternalStore(core.subscribe, () => read(core), () => read(core))
}

/** What a control that goes back does: the page before, or home from the first one of a tab. */
export function useBack() {
  const router = useRouter()
  return () => (router.history.canGoBack() ? router.history.back() : router.history.push("/"))
}
