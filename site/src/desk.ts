// The desktop app as WebAssembly (site/desk): an input in, its frame out. The frame is the one Blood's
// ui lays out for a window; snap writes it as HTML. The module imports nothing: it is the whole app.
// The browser runs it on the home page, Node when the site is built and in its tests.

export type Node = { role: string; name: string; on: boolean; off: boolean; x: number; y: number; w: number; h: number }
export type Frame = { sent: unknown[]; path: string; nodes: Node[]; html: string }
export type Shown = { sent: string[]; nodes: Node[]; html: string; notes: string[] }
export type DeskIn =
  | { Move: { x: number; y: number } } | { Down: { x: number; y: number } } | { Up: { x: number; y: number } }
  | { Text: { text: string } } | { Key: { name: string } } | { Msgs: { list: unknown[] } }
  | { Look: { dark: boolean } } | { Size: { w: number; h: number } } | { Tick: { ms: number } }

type Exports = {
  memory: WebAssembly.Memory; __wasm_call_ctors?: () => void
  blood_alloc: (bytes: number, align: number) => number; blood_free: (at: number, bytes: number) => void
  desk_open: () => bigint; desk_call: (h: bigint, at: number, n: number) => number
  desk_show: (h: bigint, at: number, n: number) => number; desk_read: (h: bigint, at: number, n: number) => number
}

export class Desk {
  readonly #w: Exports
  readonly #h: bigint
  constructor(module: WebAssembly.Module) {
    this.#w = new WebAssembly.Instance(module, {}).exports as unknown as Exports
    this.#w.__wasm_call_ctors?.()
    this.#h = this.#w.desk_open()
  }
  #run(fn: "desk_call" | "desk_show", input: unknown) {
    const w = this.#w
    const bytes = new TextEncoder().encode(JSON.stringify(input))
    const at = w.blood_alloc(bytes.length, 16) >>> 0
    new Uint8Array(w.memory.buffer).set(bytes, at)
    const size = w[fn](this.#h, at, bytes.length) >>> 0
    w.blood_free(at, bytes.length)
    const out = w.blood_alloc(size, 16) >>> 0
    w.desk_read(this.#h, out, size)
    const text = new TextDecoder().decode(new Uint8Array(w.memory.buffer, out, size))
    w.blood_free(out, size)
    if (text.startsWith("!")) throw new Error(text.slice(1))
    return JSON.parse(text)
  }
  /** Gives the app an input. */
  give(input: DeskIn): Frame { return this.#run("desk_call", input) }
  /** One component of the kit alone, after the keys it is given. */
  show(input: { name: string; dark: boolean; w: number; h: number; keys?: string[] }): Shown { return this.#run("desk_show", input) }
}
