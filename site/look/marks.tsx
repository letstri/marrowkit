import type { SVGProps } from "react"

// The marks of the look: each drawn in whole cells of a 12 by 12 grid, as the pixel face is, in the ink of its words.
// A mark is its rectangles, "x y w h" each.
const MARKS = {
  chevron: ["2 4 2 1", "3 5 2 1", "4 6 2 1", "5 7 2 1", "6 6 2 1", "7 5 2 1", "8 4 2 1"],
  out: ["4 2 6 1", "9 3 1 5", "8 3 1 1", "7 4 1 1", "6 5 1 1", "5 6 1 1", "4 7 1 1", "3 8 1 1", "2 9 1 1"],
  search: ["3 1 4 1", "2 2 1 1", "7 2 1 1", "1 3 1 4", "8 3 1 4", "2 7 1 1", "7 7 1 1", "3 8 4 1", "8 8 1 1", "9 9 1 1", "10 10 1 1"],
  menu: ["1 2 10 1", "1 5 10 1", "1 8 10 1"],
  close: ["2 2 1 1", "3 3 1 1", "4 4 1 1", "5 5 2 2", "7 4 1 1", "8 3 1 1", "9 2 1 1", "4 7 1 1", "3 8 1 1", "2 9 1 1", "7 7 1 1", "8 8 1 1", "9 9 1 1"],
  theme: ["3 1 6 1", "2 2 1 1", "9 2 1 1", "1 3 1 6", "10 3 1 6", "2 9 1 1", "9 9 1 1", "3 10 6 1", "6 2 3 8", "9 3 1 6"],
  github: ["3 1 6 1", "2 2 8 1", "1 3 10 5", "2 8 3 1", "7 8 3 1", "3 9 2 1", "7 9 2 1", "1 9 1 1", "2 10 3 1", "7 10 2 1"],
  arrow: ["1 5 9 1", "7 3 1 1", "8 4 1 1", "8 6 1 1", "7 7 1 1", "9 5 1 1"],
  // The libraries.
  components: ["1 1 4 4", "7 1 4 4", "1 7 4 4", "7 7 4 4"],
  router: ["1 2 3 1", "1 2 1 3", "1 4 3 1", "4 3 5 1", "8 3 1 5", "8 7 3 1", "10 7 1 3", "8 9 3 1", "8 8 1 1"],
  form: ["1 1 10 1", "1 1 1 4", "10 1 1 4", "1 4 10 1", "1 7 10 1", "1 7 1 4", "10 7 1 4", "1 10 10 1", "3 2 1 2", "3 8 4 1"],
  hotkeys: ["1 3 10 1", "1 3 1 6", "10 3 1 6", "1 8 10 1", "3 5 1 1", "5 5 1 1", "7 5 1 1", "4 6 4 1"],
  async: ["5 1 2 1", "8 2 1 1", "10 5 1 2", "8 9 1 1", "5 10 2 1", "3 9 1 1", "1 5 1 2", "3 2 1 1"],
  native: ["1 1 10 1", "1 1 1 10", "10 1 1 10", "1 10 10 1", "1 3 10 1", "2 2 1 1", "4 2 1 1"],
  testing: ["4 1 4 1", "5 1 1 4", "6 1 1 4", "4 5 1 1", "7 5 1 1", "3 6 1 2", "8 6 1 2", "2 8 1 2", "9 8 1 2", "2 10 8 1", "3 8 6 2"],
  devtools: ["1 1 10 1", "1 1 1 10", "10 1 1 4", "1 10 4 1", "6 6 1 5", "7 7 1 3", "8 8 1 2", "9 9 1 1", "7 10 1 1", "3 3 5 1", "3 5 2 1"],
  updater: ["5 1 2 7", "3 5 1 1", "4 6 1 1", "7 6 1 1", "8 5 1 1", "5 8 2 1", "1 8 1 3", "10 8 1 3", "1 10 10 1"],
  cli: ["1 2 1 1", "2 3 1 1", "3 4 1 1", "4 5 1 1", "3 6 1 1", "2 7 1 1", "1 8 1 1", "6 8 5 1"],
  storage: ["2 1 8 1", "1 2 10 2", "1 5 10 2", "1 8 10 2", "2 10 8 1", "8 3 1 1", "8 6 1 1"],
  behaviour: ["2 1 1 8", "3 2 1 1", "4 3 1 1", "5 4 1 1", "6 5 1 1", "7 6 1 1", "3 7 2 1", "5 7 1 3", "6 9 1 2"],
  release: ["5 1 2 1", "4 2 4 5", "3 5 1 3", "8 5 1 3", "5 7 2 1", "5 9 2 2"],
} as const

export type MarkName = keyof typeof MARKS

/** The brand: three posts, the last one cut in two: an m and a k. On a grid of 5, so at 15 points or a multiple of 5. */
export const BrandMark = ({ size = 15 }: { size?: number }) => (
  <svg viewBox="0 0 5 5" width={size} height={size} fill="currentColor" shapeRendering="crispEdges" aria-hidden>
    <path d="M0 0h1v5H0zM2 0h1v5H2zM4 0h1v2H4zM4 3h1v2H4z" />
  </svg>
)

export function Mark({ name, size = 12, ...rest }: { name: MarkName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} fill="currentColor" shapeRendering="crispEdges" aria-hidden {...rest}>
      <path d={MARKS[name].map((r) => { const [x, y, w, h] = r.split(" "); return `M${x} ${y}h${w}v${h}h-${w}z` }).join("")} />
    </svg>
  )
}
