# What the new components must do, by UI SDK

**Ready.** Written for the `components` branch; read it whole once, then the section of the component in hand.
The rest (every other component, the composition, the parity tests, the steps) follows in `docs/UI-SDK.md`.

Source: `@ui-sdk/core` and `@ui-sdk/react` 0.1.0-beta.26 (Apache-2.0), its docs and its compiled state machines
(`site/node_modules/@ui-sdk/core/dist`), and the changes queued for its next beta where they change a default.
Where the docs and the source disagree the source is given and marked **(src)**. This file states behaviour in
our own words; nothing of UI SDK's code or text is to be copied into the repository.

Names here are UI SDK's. Ours: *highlight* is the lit row; *keyboard* is `ui`'s focus; *layer* is a `prim.Layer`.

## 0. What holds for all of them

### 0.1 Which side wins

Inside a component UI SDK decides: each key, the order of focus, what closes what. The Mac decides only
what belongs to the system and not to the component. The whole list of exceptions, so far:

| Where | UI SDK | Ours (the Mac's habit) |
| --- | --- | --- |
| `mod` in a chord | Cmd on Apple, Ctrl elsewhere | Cmd |
| Disabled rows of a **menu** | focusable, reached by arrows and typeahead | skipped by arrows and typeahead, as `NSMenu` does; a screen reader still reads them (they stay in the tree, `prim.disabled`). Lists with a field (command, combobox) skip them in UI SDK too |
| Opening a context menu from the keyboard | Shift+F10, the Menu key | none of ours: Control-click is `ui`'s secondary click already; add Ctrl+Return on the focused thing only if `ui` gives no other way (ask) |
| Cancel | Escape | Escape, and Cmd+. wherever Escape closes a modal layer |
| Keys inside a text field | the browser's | `ui`'s field as it is (Home and End, Option and Cmd arrows, Ctrl+A/E) |
| Small touch screens: sheets, long press, Android Back, swipe to close a popup | has them | left out: a desktop has none. The drawer's drag stays (a trackpad and a mouse drag) |
| Forms: `name`, hidden inputs, native validation, reset, restore | has them | left out: an app's `update` holds the values. *Required* and *invalid* are looks and names only |

Everything else below is to be the same.

### 0.2 State, and who may change it

UI SDK's components are uncontrolled unless given a value; every change is asked first
(`onXChange(next, {reason, source, cancel})`). In Blood the app holds the state, so every one of ours is
controlled, and that is the same thing seen from the other side: **the component never changes what it shows by
itself; it sends one message saying what was asked and why, and the app answers by storing it or not.** So each
message that changes state must carry the *reason* (an enum, the names below), so an app can refuse one
(keep a popover open on an outside press) without the component growing a flag for it.

Reasons used below: `TriggerPress`, `ItemPress`, `OutsidePress`, `EscapeKey`, `FocusOut`, `WindowBlur`,
`ListNavigation`, `ItemHover`, `InputChange`, `ClearPress`, `Shortcut`, `Back`, `Drag`, `StepKey`,
`TrackPress`, `Swipe`, `HandlePress`, `HandleKey`, `Imperative`.

### 0.3 Layers (anything that opens over the window)

| Rule | Value |
| --- | --- |
| Escape | closes the innermost layer only, one level a press. A thing inside that uses Escape itself (a field clearing its text, a half-picked range) takes it first and the layer stays |
| Outside press | menus, comboboxes, popovers: on press **down**; dialogs and drawers: on the whole click (down and up outside), so a selection dragged out of one does not close it. A press on a scrollbar outside closes nothing |
| Outside press, the target | menu: the press is consumed (closes only). Combobox, popover, non-modal: the press also reaches what was pressed |
| Focus leaving (Tab out, the window going behind) | closes menus and comboboxes (`FocusOut`, `WindowBlur`); never closes a dialog or a modal drawer |
| Scrolling the page under it | closes nothing; the layer follows its anchor. An anchor that leaves the tree closes it |
| Focus on open | by keyboard or by code: the component's first target (below). By pointer: per component (a menu: its panel, nothing lit). By hover: none, the keyboard stays where it is |
| Focus on close | back to what opened it, if the keyboard was inside; never when it closed *because* focus left, nor when the outside press landed on something that takes the keyboard. If the opener is gone: what had the keyboard before it opened |
| Nested | closing a parent closes its children first; a child that refuses keeps the parent open |
| Placement | below its anchor, aligned to its start, 4 pt away, 8 pt from the window's edges; flips to the opposite side only when that side overflows strictly less; then shifts along the edge, never detached from its anchor; when it still does not fit it lies over its anchor. Height is capped at the room it has and it scrolls inside. (`prim.place_at` has all but the 4 and "strictly less": keep ours where they differ by a point) |
| Motion | UI SDK animates nothing itself. Ours keeps the kit's rule: what the pointer opened comes, what a key opened is there at once, everything goes at once; under Reduce Motion nothing moves |

### 0.4 Lists under a field (command, combobox)

The keyboard never leaves the field; the list has a highlight, told to a screen reader as the field's active row.

| Key (field has the keyboard) | Effect |
| --- | --- |
| Down, Up | next, previous row that can be taken; round past the ends unless `loop` is off (then it stays). From nothing lit: Down the first, Up the last |
| Cmd+Down, Cmd+Up **(src)** | last, first |
| Page Down, Page Up **(src)** | 10 rows, stopping at the ends, never round |
| Ctrl+N, Ctrl+P **(src, Apple only)** | next, previous |
| Home, End | the field's caret. **Never the list's** |
| Space | a space in the field |
| Left, Right | the field's caret |

- The pointer moving over a row lights it (`ItemHover`); a pointer that has not moved lights nothing (a list
  scrolled under a still pointer keeps the keyboard's highlight). Next beta: a row lit by the pointer does not
  scroll the list; one lit by a key scrolls it into sight.
- A press on a row never takes the keyboard from the field.
- Filtering: case and accents ignored, what was typed trimmed. `contains`, `starts with`, or `fuzzy` (same
  = 1; at the start 0.9; at a word's start 0.75; inside 0.6; each plus 0.09 × typed/label; else letters in
  order, 0.1 + 0.4 × bonus/(2 × letters), a bonus each for a letter at a word's start and for one right after
  the one before; a keyword counts 0.95). Rows are re-ordered by score only under fuzzy, groups by their
  best row; an empty group and a rule left at an edge or doubled are dropped. `prim.Finder` and
  `prim.match` already do this.
- Said to a screen reader: 500 ms after typing rests, with something typed, "No results", "1 result",
  "N results", "Loading". Not on every key. The lit row is read as the active row, not announced.
- Typed with an input method: while composing, the list keeps its filter and no key of the list acts.

### 0.5 Typeahead (lists without a field: menu, context menu)

A buffer that empties 500 ms after the last key; a letter key with no Cmd, Ctrl or Option. One letter looks
from the row after the lit one; more letters look from the lit row (it stays while it still matches); the
match is at the label's start, case and accents ignored, going round. The same letter again steps to the
next row starting with it. Space is a letter only while the buffer holds something. (`ui.kit.MenuState.typeahead`
is given a query: the buffer and its clock are to be ours, in one place.)

## 1. Command menu

UI SDK's Command is **not a popup**: a field over a list that is always open, with no close, no placement and
no focus trap. A palette is that inside a dialog (opened by a chord, Cmd+K by habit) or a popover. Its
`value` is the row *lit*, not one chosen.

| Key | Effect |
| --- | --- |
| typing | filters (default `fuzzy`); the best match is lit after every change of the text |
| 0.4's keys | move the highlight; disabled rows skipped |
| Enter | runs the lit row (`ItemPress`); nothing lit: nothing, and the key is taken. Never while composing |
| Escape | first empties the text; then goes back one page; with neither, **not handled**: the dialog around it closes |
| Backspace in an empty field | back one page, with that page's text as it was (`Back`) |
| a row's own chord (Cmd+P) | runs it while the list is up, found or not, on any page (`Shortcut`) |
| Tab | not handled (in a dialog: the dialog's) |

| Rule | Value |
| --- | --- |
| Highlight | the first row that can be taken, from the start; re-set to the best after each change of the text; when only the rows change, kept while its row is there |
| Pages | a row may open a page of rows (a sub-list): the text is kept per page; the highlight settles again |
| Running | a row's own action, then the list's; an action still running marks the row pending (taken no second time) and the list does not close by itself |
| Empty | an empty-state line when nothing matches; with nothing typed an app may show other rows (recent ones) |
| Roles | field: a combo box, always expanded; list: a list box; rows: options, the lit one selected; groups named; a chord's keys are the row's shortcut, not read as text |
| Long lists | the finder holds every row; only those in sight are built (`virtual_list`); a screen reader is told a row's place and the count |
| Not in it | multiple choice, a value kept, a whole-control disabled state |

## 2. Combobox

| Key | List closed | List open |
| --- | --- | --- |
| typing | opens (`InputChange`), filters (default `contains`) | filters; lights the first match (next beta's default; an exact label match before an earlier partial one); off when any text is a value |
| Down / Up | opens, first / last lit | 0.4 |
| Option+Down **(src)** | opens, nothing lit | |
| Option+Up **(src)** | | closes (`EscapeKey`) |
| Enter | the window's (a dialog's default) | takes the lit row; with none lit, the row whose label is what was typed; else a *create* row; else, where any text is a value, the text. The key is always taken while open |
| Escape | not handled | closes **and** puts the chosen label back in the field, in the one press **(src)** |
| Tab | moves on | closes (`FocusOut`) and moves on, taking nothing |
| Backspace, field empty, several chosen | removes the last chip | same |
| Left at the field's start, chips there | the keyboard goes to the last chip | same |
| on a chip: Left, Right | previous, next chip; past the last, the field | |
| on a chip: Backspace, Delete | removes it; the keyboard to the chip before, else after, else the field | |
| on a chip: Escape | back to the field | |

| Rule | Value |
| --- | --- |
| Opening by pointer | a click in the field opens it; its button toggles and gives the keyboard to the field |
| One value | taking a row sets the field to its label and closes. Opened again, every row shows (the filter is off until something is typed) with the chosen one marked |
| Several | taking toggles, the list stays open, the text is emptied; chips; a most-chosen count dims the rest |
| Closing with text not taken | one value: the field goes back to the chosen label. Emptying the field clears the value at once; Escape then brings it back |
| Clear button | empties value and text, keyboard stays in the field (`ClearPress`) |
| Dismissal | 0.3: outside press (down; the press goes through), focus leaving, the window behind |
| Disabled / read-only | disabled: no keyboard, dimmed. Read-only: takes the keyboard, never opens or changes |
| Roles | field: combo box, expanded or not, its active row; list: list box (multi-selectable for several); rows: options, selected; chips: a named group each. Said: 0.4's counts, and "<label> removed" for a chip |
| Placement | 0.3, anchored to the chips' box, else the field; as wide as its anchor |
| Async | the app gives rows and a status (idle, loading, error) and filtering is off (`Match.Given`); the chosen label survives results without it; "nothing matches" only while idle |
| Autocomplete (its sibling) | the value is the text itself; closing never reverts it; Enter with a row lit fills it in and does not submit |

## 3. Context menu (and what every menu does)

A context menu in UI SDK is the Menu, opened from an area in place of a button. So this is the menu's table;
`kit.menu` is to do all of it, opened either way.

| Key | Effect |
| --- | --- |
| Down, Up | next, previous; from nothing lit the first, the last; round unless `loop` is off |
| Home, Page Up / End, Page Down | first / last **(src: paging is first and last)** |
| Enter, Space | takes the lit row; on a submenu's row opens it, its first row lit |
| Right | on a submenu's row: opens it, first row lit |
| Left | in a submenu: closes it, the keyboard back on its row |
| Escape | closes the innermost level only |
| Tab, Shift+Tab | closes the whole menu (`FocusOut`) |
| letters | 0.5 |

| Rule | Value |
| --- | --- |
| Opening | secondary click anywhere in the area: its corner at the pointer, **nothing lit**, the panel holds the keyboard. A secondary click elsewhere in the area while open moves it there, highlight cleared. From a button: a press opens with nothing lit; Enter, Space, Down open with the first lit; Up with the last |
| Pointer | moving over a row lights it (and it is where the keys go on from); a still pointer lights nothing; leaving the panel clears the highlight unless a submenu is open |
| Press, drag, release (a button's menu) | the menu opens on press down; released at least 200 ms later and either 4 pt away or off the button: over a row takes it, outside closes; a quick click leaves it open |
| Submenu by pointer | opens after the pointer rests 100 ms on its row; no delay to close: moving to a sibling closes it at once, **unless** the pointer is in the safe triangle: from where it left the row to the submenu's near edge, that edge taken 8 pt past its top and foot, while it keeps getting nearer; resting 100 ms inside ends it |
| Taking a row | closes every level, the keyboard back to what opened it (unless the action moved it: a dialog). A checkbox or radio row toggles and **stays open** |
| Rows | action, checkbox, radio group, submenu, rule, group label. Arrows skip rules and labels (and, ours, disabled rows) |
| Dismissal | outside press down closes all levels and is consumed; the window behind closes all |
| Roles | menu, named by its opener or a name given; rows: menu items (checkbox, radio with their state); a submenu's row says it has one and whether it is open |
| Placement | from a button 0.3; a submenu beside its row, its first row level with it, flipping to the other side; a context menu at the point |

## 4. Textarea

UI SDK adds nearly nothing to a text area: growing with its text, and a chord that submits.

| Key | Effect |
| --- | --- |
| Enter | a new line, always, unless a submit chord is set |
| submit chord `enter` | Enter with no Shift, Option or Cmd submits; Shift+Enter (and Option+, Cmd+) a new line |
| submit chord `mod+enter` | Cmd+Enter submits; Enter a new line |
| Enter while composing | never submits |
| Escape | nothing (in a group with a Clear button: empties a filled one) |
| Tab | moves on (it is not a code editor) |

| Rule | Value |
| --- | --- |
| Growing | opt-in: as tall as its text between a least and a most the look sets; past the most it scrolls inside; grows and shrinks |
| Submit | sends the app's message; with none set, the key is left alone |
| Limits | no counter and no limit of its own: an app counts from the text it holds |
| Disabled / read-only | disabled: no keyboard. Read-only: keyboard, selection and copy, no edit |
| Roles | a text field of several lines, named by its label; its description and error read with it |

## 5. Slider

| Key (a thumb has the keyboard) | Effect |
| --- | --- |
| Right, Up | one step up (Right flips in right-to-left; Up never) |
| Left, Down | one step down |
| Shift+arrow, Page Up, Page Down | one large step (default 10 steps) |
| Home, End | its least, its most: for a range, as far as the neighbour thumb allows |
| Escape **while dragging** | back to the value the drag began at; nothing committed |
| Tab | each thumb is one stop, in order |
| Option+arrow, Cmd+arrow **(src)** | a plain step |

| Rule | Value |
| --- | --- |
| Steps | counted from the least, not from 0; a step from off the grid goes to the next line that way; a large step adds, clamps, then rounds; rounding keeps 0.1 steps clean |
| Press on the track | the nearest thumb jumps there (`TrackPress`) and the same press goes on as its drag |
| Press on a thumb | it does not jump: where it was grabbed stays under the pointer |
| Drag | no threshold; follows past the ends by holding the end; goes on outside the slider; a move a frame |
| Range | thumbs never cross (an optional least gap). Thumbs on one value: a press below takes the first, above the last, on them none until the pointer moves, then by its direction |
| Change against commit | **two messages**: a change at every step of a drag or a held key (`Drag`, `StepKey`), and one commit when the pointer lifts, the key comes up, or the keyboard leaves with the key down; none when nothing changed |
| Focus | a press gives that thumb the keyboard **with no ring** (a pointer's focus) |
| Wheel | nothing |
| Disabled / read-only | disabled: no keyboard, no press. Read-only: keyboard, keys taken and doing nothing |
| Roles | a slider a thumb: value, least, most (a range's thumbs: their neighbours as bounds), the value as formatted text, orientation; a range's thumbs named apart. Nothing announced |

## 6. Sidebar

**UI SDK has no sidebar.** It shows one built from other parts, and those give its behaviour:

| Rule | Value |
| --- | --- |
| Divider | focusable; Left and Right resize; Enter collapses and opens again; Escape while dragging puts the width back (as its Resizable; ours: `prim.seams`' keys) |
| Collapse by drag | dragged under its least width it collapses in one step once the pointer passes halfway between collapsed and least; it never rests in between |
| Open or closed | kept by the app across launches |
| Toggle | an ordinary button (Tab, Space, Enter) that says whether the sidebar is open; a chord is the app's (Cmd+\\ or Ctrl+Cmd+S by Mac habit, not UI SDK's) |
| Rows | Up and Down move among them (one Tab stop, roving); the current one is marked current for a screen reader; sections open and close as a tree's: Right opens, Left closes or goes to the parent |
| Collapsed | its rows are out of the Tab order and the tree |

## 7. Accordion

| Key | Effect |
| --- | --- |
| Enter, Space on a header | toggles it |
| Tab, Shift+Tab | every header is a stop, in order, disabled ones too, and into an open panel |
| Arrows, Home, End | **nothing** (UI SDK took them out, as the ARIA practice did) |

| Rule | Value |
| --- | --- |
| One open (default) | opening one closes the other. `collapsible` (default on) off: the open one cannot close, and its header says it cannot |
| Several | each alone |
| Focus | closing a panel that holds the keyboard gives it to its header |
| Disabled | at the whole, an item or a header: stays a Tab stop, read as dimmed, takes no press |
| Message | one, with the set of open items after it and the reason; refusing it refuses the whole change |
| Motion | a panel open at first draw does not animate; (ours: by the pointer it eases, by a key at once) |
| Roles | header: a button that says expanded or not, inside a heading; panel: a region named by its header |

`ui.kit.AccordionState` holds the open set and its two modes; the keys above are all it needs.

## 8. Collapsible

Accordion's one item: Enter and Space toggle and the keyboard stays on the trigger; Tab goes into an open panel
and past a closed one (not built); closing with the keyboard inside gives it to the trigger; disabled stays a Tab
stop. Trigger: a button that says expanded. One message: open or not, with the reason.

## 9. Card, 10. Breadcrumb

**UI SDK has neither.** A card has no behaviour: it is no Tab stop and has no role; what it holds has its own. A
card that is pressed as a whole is a button with a stable name, not a card with a click.

Breadcrumb, by the ARIA practice (UI SDK is silent): each crumb but the last is a link and a Tab stop of its own,
with **no arrow keys**; the last is the current page, marked current, not a link and no stop; the row is named
("Breadcrumb"); the separators are not read. Crumbs that do not fit fold into one "…" button that opens a menu
(section 3) of them.

## 11. Avatar

No keys, no focus, no pointer. One state: none, loading, loaded, failed.

| Rule | Value |
| --- | --- |
| Fallback | shown whenever the image is not loaded; with a delay set, only after it. The delay runs once, from the first draw |
| A new image over a loaded one | the old one stays until the new one loads: no flash of the fallback. If it fails: the fallback |
| An image known at once (cached) | no fallback flash |
| Read | by its name once loaded; before, the fallback's text. One that is pressed is a button named for what it does |

## 12. Calendar

One Tab stop (roving): the chosen day in view, else today, else the first day that can be picked.

| Key (a day has the keyboard) | Effect |
| --- | --- |
| Left, Right | a day back, on (flipped in right-to-left) |
| Up, Down | a week back, on |
| Home, End | first, last day of that week |
| Page Up, Page Down | a month back, on: the same day, or that month's last |
| Shift+Page Up, Shift+Page Down | a year back, on |
| Enter, Space | picks the day |
| Escape | with a range half picked: drops its start, and the key is taken; else not handled (a popover around it closes) |
| Cmd or Ctrl with any of them **(src)** | ignored |
| Shift+arrows **(src)** | as the arrows: there is no extending a range by keys |

| Rule | Value |
| --- | --- |
| Bounds | every key's target is clamped to the least and most date: keys stop there |
| Crossing a month | the month turns first, then the day takes the keyboard; keys pressed fast still land right |
| Previous, Next | a month (or a page of months); at a bound they stay Tab stops and say they are dimmed |
| One day | a press sets it; the chosen one again keeps it, unless it may be deselected |
| Several | each press toggles |
| Range | first press the start, value unchanged; hover or the keyboard previews to there; second press sets it once, in order; a press that would break its limits changes nothing |
| Unavailable days | **take the keyboard** (so they can be found) and cannot be picked. Days past the bounds take nothing |
| Days of the next month shown | not in the arrows' order, pressable: picks, then turns the month |
| Week starts | by the system's locale, or given |
| Roles | a grid named "October 2026"; column heads by full weekday name; a day by its full date, selected or not, today marked current, unavailable dimmed. **Said**: the month's name, politely, when the month turns. Nothing else |
| Read-only | keys and paging work, nothing is picked |

## 13. Date picker

UI SDK's is **a plain text field, a button and a popover with the calendar**; not a field of segments.

| Key | Where | Effect |
| --- | --- | --- |
| typing | field | free text, read only on commit |
| Enter, or the keyboard leaving | field | commit: a date sets the value and rewrites the text in the locale's form; empty clears it; anything else leaves the text, marks it invalid and keeps the value |
| Option+Down | field | opens the calendar |
| Enter, Space | button | toggles it |
| section 12's keys | calendar | |
| Escape | calendar | a half-picked range first; then closes, the keyboard to the button |
| Tab | popover | through its controls; leaving it closes it |

| Rule | Value |
| --- | --- |
| Opening | by the button only (a press in the field only focuses it); the month turns to the value, and the chosen day, else today, takes the keyboard |
| Picking | a day (or a range's end) fills the field, closes, the keyboard to the button; a range's start keeps it open |
| What is read as a date | the locale's order with any separator; ISO; 8 or 6 digits; two numbers (this year); month names. Two-digit years: at most 20 years ahead |
| Popover | not modal; 0.3; under the field's start |
| Roles | field: a text field with its form as a hint; button: "Choose date", with the date once chosen, says it opens a dialog; popover: a dialog named the same |

## 14. Drawer

A dialog that comes from an edge and can be dragged. Modal by default: Tab stays inside, the window behind takes
nothing, Escape closes the top one.

| Key | Where | Effect |
| --- | --- | --- |
| Tab, Shift+Tab | inside | round inside it |
| Escape, Cmd+. | anywhere | closes the top drawer; one that may not be dismissed nudges toward closing and springs back |
| Enter, Space | handle | the next larger stop, round to the smallest (`HandlePress`) |
| arrow away from its edge / toward it | handle | a stop larger / smaller, never round (`HandleKey`) |
| Home, End | handle | smallest, largest stop |

| Rule | Value |
| --- | --- |
| Focus | opened by a key or by code: its first control (put the safest first); closed: back to what opened it |
| Outside press | closes on the whole click |
| Drag | begins after 4 pt along its axis (a move mostly across cancels it); by a mouse only from what is no control, or the handle; never from a field |
| Scrolling inside | scrolls first; at its top the same gesture moves the drawer |
| Release | among closed and its stops: slower than 0.5 pt/ms, the nearest to where it is; else the nearest to where it would coast to (speed × 99 ms), never one behind its direction. So less than half of the smallest stop showing, or a flick toward the edge, closes it (`Swipe`) |
| Past its largest stop | rubber band, under 24 pt |
| Settling | a critically damped spring of 0.34 s (0.88 damping with speed); a press while it settles catches it. Reduce Motion: a 150 ms fade, no slide |
| Roles | a dialog, modal, named by its title; the handle: a button |
