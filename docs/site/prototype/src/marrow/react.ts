import { createContext, useContext, useSyncExternalStore } from "react"
import type { Core } from "./core"

export const CoreContext = createContext<Core | null>(null)
export const useCore = () => useContext(CoreContext)!
/** A view model, read again after every message. */
export function useVm<T>(read: (core: Core) => T): T {
  const core = useCore()
  return useSyncExternalStore(core.subscribe, () => read(core), () => read(core))
}
