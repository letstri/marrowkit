// The example's screens, whose links are of its own router and not of this one.
declare module "@example/screens" {
  export function ListScreen(props: { m: { show: "All" | "Open" | "Done"; rows: { id: number; title: string; done: boolean }[]; draft: string; left: number; can_add: boolean; empty: string; ready: boolean } }): import("react").ReactNode
}
