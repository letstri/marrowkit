import type { Locator } from "@playwright/test"

/** The keyboard, as the browser under test has it: Safari stops at buttons only with Option held. */
export type Hands = { press: (key: string) => Promise<void>; tab: (times?: number) => Promise<void> }

/** What a key does with a component, and what proves it: on the desktop, the keys to give a frame of
    the example and what it then sends; on the web, a run on the live example, the keyboard just
    before its first stop. A component with no keys file is held to be no stop of Tab. */
export type Keys = {
  key: string
  desktop?: { does: string; keys: string[]; sends: string[] }
  web?: { does: string; run: (stage: Locator, hands: Hands) => Promise<void> }
}[]
