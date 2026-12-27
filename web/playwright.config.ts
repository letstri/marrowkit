import { browserTests } from "./playwright.shared"

// The gallery's two builds: with Tailwind, and on the plain stylesheet.
export default await browserTests(
  { address: "MK_GALLERY", cwd: "gallery" },
  { address: "MK_GALLERY_PLAIN", cwd: "gallery", env: { MK_LOOK: "plain" } },
)
