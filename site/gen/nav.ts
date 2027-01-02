import type { MarkName } from "../look/marks.tsx"

// Where every page is: the ONE source of the bar's menu, the list beside a page, a phone's sheet, Next and Previous, and llms.txt.
// A page's head names its group (`section:`); a group is of one door. What a door's panel shows is said here by address, and the
// build stops when an address is no page's.

export type Group = { name: string; /** What its pages do, in the Docs' panel. */ line?: string }
export type Shown = { to: string; /** In the panel; a page's title where none is said. */ name?: string; line: string; mark?: MarkName }
export type DoorOf = { name: string; groups: Group[]; /** The panel: a few links, in columns. */ menu: { cols: number; links: Shown[]; foot?: { words: string; name: string; to: string } } }

export const ALONE = "Without our service"

export const DOORS: DoorOf[] = [
  {
    name: "Docs",
    groups: [
      { name: "Start", line: "Install, open a window, hold some state." },
      { name: "Build", line: "Components, keys, files and a second screen." },
      { name: "Style", line: "Colours, corners, a component of your own." },
      { name: "Test", line: "Use the app as a person would, with no window." },
      { name: "Ship", line: "An application: signed, released, updated." },
      // No step of the path: for who wants no service of ours.
      { name: ALONE },
    ],
    // The path: each step leads to its first page.
    menu: { cols: 1, links: [], foot: { words: "One path, read in order.", name: "Begin", to: "/install" } },
  },
  {
    name: "Libraries",
    groups: [{ name: "Libraries" }, { name: "Native" }],
    menu: {
      cols: 2,
      links: [
        { to: "/components", name: "Components", line: "Buttons, menus, tables. The look is yours.", mark: "components" },
        { to: "/packages/router", line: "Screens with addresses, and the way back.", mark: "router" },
        { to: "/packages/form", line: "Each error at the right time.", mark: "form" },
        { to: "/packages/hotkeys", line: "Shortcuts, right on every keyboard.", mark: "hotkeys" },
        { to: "/packages/async", line: "What an app loads, beside the window.", mark: "async" },
        { to: "/system", name: "Native", line: "Menus, notifications, secrets, files.", mark: "native" },
        { to: "/packages/testing", line: "Press, type and read a window with none open.", mark: "testing" },
        { to: "/packages/devtools", line: "What goes on in your window, beside it.", mark: "devtools" },
        { to: "/packages/updater", line: "An app that updates itself.", mark: "updater" },
        { to: "/marrow", line: "Starts an app, builds it, signs it.", mark: "cli" },
      ],
      foot: { words: "Take one library, or take them all.", name: "How to add one", to: "/packages" },
    },
  },
  {
    name: "Components",
    groups: [{ name: "Overview" }, { name: "Foundations" }, { name: "Buttons" }, { name: "Fields" }, { name: "Lists and tables" }, { name: "Popups" }, { name: "Layout" }, { name: "Messages" }],
    menu: {
      cols: 2,
      links: [
        { to: "/components/button", line: "Six kinds, four sizes." },
        { to: "/components/text-field", line: "One line, with an icon or a button inside." },
        { to: "/components/menu", line: "Actions, with arrows and letters." },
        { to: "/components/select", line: "One of a list, or several." },
        { to: "/components/dialog", line: "A question over the window." },
        { to: "/components/table", line: "Sorted, picked, thousands of rows." },
        { to: "/components/command", line: "Commands found as one types." },
        { to: "/components/sidebar", line: "Sections beside a page." },
      ],
      foot: { words: "The behaviour is ours, the look is yours.", name: "All components", to: "/components" },
    },
  },
]

/** The doors that lead out of the site. */
export const OUT = [{ name: "Release", to: "https://release.marrowkit.com" }]
export const GITHUB = "https://github.com/wannabespace/marrowkit"

export const GROUPS = DOORS.flatMap((d) => d.groups.map((g) => g.name))
export const doorOf = (group: string) => DOORS.find((d) => d.groups.some((g) => g.name === group))?.name ?? group
