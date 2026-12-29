/** Counts what is opened on the real site, in the maker's own project in the EU. Nothing is kept on the reader's device:
    the id is made anew as the site opens and is gone with it. No location, no address's query but the campaign's, and
    of where one came from only the host. Silent for who asks not to be tracked. */
const KEY = "phc_pjcwL6LTpEnXw4sZq6ixn78fAA9tRgcpmtY7o3qE7JxP"
let id = ""
let from: string | undefined

export function count(path: string) {
  if (location.hostname !== "marrowkit.com" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl || navigator.doNotTrack === "1") return
  id ||= "marrowkit-site-" + Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("")
  // Where one came from is the first page's alone.
  from = from === undefined ? URL.parse(document.referrer)?.hostname ?? "$direct" : location.hostname
  const campaign = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^utm_(source|medium|campaign)$/.test(k)).map(([k, v]) => [k, v.slice(0, 80)]))
  const properties = { $current_url: location.origin + path, $host: location.hostname, $pathname: path, $referring_domain: from, $process_person_profile: false, $geoip_disable: true, ...campaign }
  fetch("https://eu.i.posthog.com/i/v0/e/", { method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer", body: JSON.stringify({ api_key: KEY, event: "$pageview", distinct_id: id, properties }) }).catch(() => {})
}
