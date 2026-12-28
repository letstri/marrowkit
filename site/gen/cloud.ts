import type { Block } from "./page.ts"

// MarrowKit Cloud is said in one place of its own, /cloud. Another page has at most this card, apart from its text.

export const parts: Record<string, () => Block[]> = {
  cloud: () => [{ aside: "Do not want to do this by hand? MarrowKit Cloud builds, signs and releases it from a page.", to: "/cloud", words: "Build in the cloud" }],
  // A build as its page shows it, drawn: nobody's.
  build: () => [{ build: "Tasks 12", took: "2 min 4 s", job: "macOS on Apple silicon", steps: [["Take the source", "3 s"], ["Build the app", "1 min 11 s"], ["Sign it, and send it to Apple"], ["Give MarrowKit its files"]] }],
}
/** Where a build runs. It is said by /cloud alone, and will change. */
export const WHERE = "Today a build runs in your own GitHub Actions, on its minutes."
