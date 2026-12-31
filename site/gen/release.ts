import type { Block } from "./page.ts"

// MarrowKit Release, the service that signs and delivers, is said in one place of its own, /release. Another page has at most the card, apart from its text.

export const parts: Record<string, () => Block[]> = {
  release: () => [{ aside: "Do not want to do this by hand? MarrowKit Release signs the app and delivers it for you.", to: "/release", words: "MarrowKit Release" }],
  "open release": () => [{ door: "Open MarrowKit Release", to: "https://release.marrowkit.com", line: "Sign in with GitHub. The first app is added in a minute." }],
  way: () => [{ way: [
    { name: "Your code", line: "It stays with you." },
    { name: "Your build", line: "Made on your computer or in your CI." },
    { name: "MarrowKit Release", line: "Signs it, has Apple check it, packs it." },
    { name: "People", line: "Download it, and get the updates." },
  ] }],
  share: () => [{
    share: [{ at: 5, name: "5%", line: "of people first" }, { at: 25, name: "25%", line: "when all is well" }, { at: 50, name: "50%", line: "then half" }, { at: 100, name: "Everybody", line: "at the end" }],
    back: "Something is wrong? Take it back: the version before is served again. Copies that have updated already stay as they are.",
  }],
  cards: () => [{ cards: [
    { name: "Sign in", line: "You get an organisation of your own." },
    { name: "Add your app", line: "Its name, and the systems it is for.", code: "Add an app" },
    { name: "Give the key it is signed with", line: "For a Mac, your Developer ID certificate from Apple. For Linux and Windows the app's page makes one." },
    { name: "Send a build", line: "From your computer, or from your CI: the app's page has the file for each. The first time, it asks whether the build is yours.", code: "marrow sign" },
    { name: "Release it", line: "To everybody, or to a few people first.", code: "Release" },
  ] }],
}
