import type { Block } from "./page.ts"

// MarrowKit Cloud is said in one place of its own, /cloud. Another page has at most the card, apart from its text.

export const parts: Record<string, () => Block[]> = {
  cloud: () => [{ aside: "Do not want to do this by hand? MarrowKit Cloud signs and releases the app for you.", to: "/cloud", words: "MarrowKit Cloud" }],
  "open cloud": () => [{ door: "Open Cloud", to: "https://cloud.marrowkit.com", line: "Sign in with GitHub. Free to begin." }],
  way: () => [{ way: [
    { name: "Your code", line: "It stays with you." },
    { name: "Your build", line: "Made in your GitHub Actions or on your computer." },
    { name: "Cloud", line: "Signs it, has Apple check it, packs it." },
    { name: "People", line: "Download it, and get the updates." },
  ] }],
  share: () => [{
    share: [{ at: 5, name: "5%", line: "of people first" }, { at: 25, name: "25%", line: "when all is well" }, { at: 50, name: "50%", line: "then half" }, { at: 100, name: "Everybody", line: "at the end" }],
    back: "Something is wrong? Take it back: the version before is served again. Copies that have updated already stay as they are.",
  }],
  cards: () => [{ cards: [
    { name: "Sign in", line: "With GitHub. You get a workspace of your own." },
    { name: "Add your app", line: "Its name, its identifier and its repository.", code: "Add an app" },
    { name: "Give the key it is signed with", line: "For a Mac, your Developer ID certificate from Apple. For Linux the app's page makes one." },
    { name: "Build it", line: "Add the workflow to your repository, or build on your computer. The first time, Cloud asks whether the build is yours.", code: "marrow cloud build" },
    { name: "Release it", line: "To everybody, or to a few people first.", code: "Release" },
  ] }],
}
