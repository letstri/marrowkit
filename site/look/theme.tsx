import { createLocalStorage, createPreference } from "@ui-sdk/core"
import { usePreference } from "@ui-sdk/react/preferences"
import { Button } from "./button"
import { Mark } from "./marks"

/** Light, dark or the system's, kept between visits and on <html> as data-theme before the first paint. Give it to <Preferences>. */
export const theme = createPreference({
  values: ["system", "light", "dark"],
  defaultValue: "system",
  attribute: "data-theme",
  global: true,
  storage: createLocalStorage("mk-theme"),
})

/** The bar's button for it: a press goes to the next of the three. */
export function ThemeButton() {
  const { value } = usePreference(theme)
  const next = theme.values[(theme.values.indexOf(value) + 1) % theme.values.length]
  return (
    <Button variant="ghost" size="icon" className="icon-button" aria-label={`Theme: ${value}. Switch to ${next}`} title={`Theme: ${value}`} onClick={() => theme.set(next)}>
      <Mark name="theme" />
    </Button>
  )
}
