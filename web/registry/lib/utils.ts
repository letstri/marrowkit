/** Joins class names. With no Tailwind there is nothing to merge; a Tailwind app has shadcn's `cn` here. */
export function cn(...parts: unknown[]) {
  return parts.filter((p) => typeof p === "string" && p).join(" ")
}
