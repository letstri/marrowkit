import { createLocalStorage, createPreference } from "@ui-sdk/core"

/** Light, dark or the system's, kept between visits and on <html> before the first paint. */
export const theme = createPreference({
  values: ["system", "light", "dark"],
  defaultValue: "system",
  attribute: "data-theme",
  global: true,
  storage: createLocalStorage("mk-theme"),
})
