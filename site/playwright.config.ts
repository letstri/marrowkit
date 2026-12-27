import { browserTests } from "../web/playwright.shared"

export default await browserTests({ address: "MK_SITE", serve: "node host.ts" })
