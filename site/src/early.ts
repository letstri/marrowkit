/** What is typed between the ask for the search and its field: a reader who knows the keys does not wait for
    a script, a file or a page. It runs in the document's head, before all of them. */
export type Early = { on: boolean; text: string; go: boolean }
declare global { interface Window { __find: Early } }

export const FIND = "mk-find"

export const early = `(() => {
  const f = window.__find = { on: false, text: "", go: false }
  addEventListener("keydown", (e) => {
    if (e.target.closest?.(".finder-field")) return
    const held = e.metaKey || e.ctrlKey || e.altKey
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") { f.on = true; dispatchEvent(new Event("${FIND}")) }
    else if (!f.on || held) return
    else if (e.key === "Enter") f.go = true
    else if (e.key === "Escape") f.on = f.go = false, f.text = "", dispatchEvent(new Event("${FIND}"))
    else if (e.key === "Backspace") f.text = f.text.slice(0, -1)
    else if (e.key.length === 1) f.text += e.key
    else return
    e.preventDefault()
    e.stopPropagation()
  }, true)
})()`

/** Takes what was typed so far, once the field has the keyboard. */
export function taken(): Early {
  const was = { ...window.__find }
  Object.assign(window.__find, { on: false, text: "", go: false })
  return was
}
