# MarrowKit against UI SDK

What UI SDK is, what of it `prim` and the kit have, and what to build so a person at a MarrowKit app
finds the keyboard, the pointer and a screen reader doing what they do in a UI SDK app. For the agent that
builds it. The components that came beside it are specified in `docs/UI-SDK-NEW.md`.

Read from: `@ui-sdk/core` and `@ui-sdk/react` 0.1.0-beta.26 (Apache-2.0; its docs and its compiled state
machines, which win where the docs are silent), the changes queued for its next beta, and ours by its source and
tests (`blood test prim`: 143 passed; the kit's tests were read, not run). Behaviour is restated here in our
words. **Nothing of UI SDK's code or text goes into the repository**; if a table of its constants is ever
copied closely, Apache-2.0 asks for its notice in `THIRD_PARTY_NOTICES.md`.

## 1. The sense of it

**What a person feels.** Every control answers the keyboard the way the same control does everywhere: Tab goes
from one *thing* to the next (a radio group, a toolbar, a menu are one thing each), arrows move inside it,
Home and End reach its ends, letters find a row, Enter and Space act, Escape backs out one level and the keyboard
returns to where it was. A pointer and a keyboard can be mixed mid-gesture without either losing its place. What
opens over the page knows what opened it, closes for the reason one expects, and says what it is to a screen
reader. Nothing surprises twice: the same rule holds in the menu, the select, the combobox and the tree.

**What an author gets.** Parts with no look, and state apart from both. A component is uncontrolled until given
a value; every change is *asked* first, with a reason (`outside-press`, `escape-key`, `list-navigation`) and
may be refused. Behaviours (roving focus, typeahead, selection, popup, drag) are small, know nothing of each
other, and meet only in a component's own code. A test harness sends keys as a person would and reads state,
focus and what was announced; a pattern checker holds any component of a kind (menu, tabs, listbox) to that
kind's rules.

**How it composes.** `behaviour → primitive (state + parts) → renderer → your look`. One popup machine under
menu, select, popover, dialog and tooltip, differing by a preset; one list engine under select, listbox,
combobox and command; one change path under everything.

**Ours.** We have the floor and little of the house. `prim.Root` already gives what a browser gives a page and
UI SDK takes for granted: the focus ring by modality, focus given back, layers with Escape, text selection,
page keys. On it stand few components, each wired its own way, and several behaviours people feel are
different: a group is many Tab stops, Enter toggles a checkbox, a menu knows one letter, nothing is asked with a
reason, nothing is announced, and nothing reads right to left.

| | UI SDK | Ours |
| --- | --- | --- |
| Have | modality ring, layers and Escape, give-back on close, placement, virtual lists, reduced motion, drag with Escape | the same, in `prim.Root`, `Layer`, `place_at`, `visible_rows`, `Column`, `Dock` |
| Have in another form | controlled or uncontrolled, change + cancel | always controlled: the app stores what a message asks, or does not. No reason on the message yet |
| | parts composed in markup, state in a store | functions called in `draw`, state in the app, one message type |
| | behaviours meeting in a primitive's `api` | `prim` values meeting in `update`; four shapes today (§4) |
| | pattern checks on mounted markup | `probe`'s model walk over the gallery (8 rules, stateless specimens) |
| Lack | one Tab stop a composite; typeahead with a buffer; reasons; announcements; right to left; hover intent beyond tooltips; submenus, context menus; multi-selection; hold to repeat; read-only | |

## 2. Which side wins

One rule, and its exceptions are all here. A new exception is added to this table or it is a bug.

> **Inside a component UI SDK decides. The Mac decides what is the system's and not the component's: the
> names of keys and gestures, how text is edited, and what every AppKit app does with the pointer's focus and
> with a modal window.**

| # | Where | UI SDK | Ours | Why |
| --- | --- | --- | --- | --- |
| 1 | `mod` | Cmd on Apple, Ctrl elsewhere | Cmd; Ctrl+N and Ctrl+P stay next and previous in lists under a field, as UI SDK does on Apple | names of keys |
| 2 | A press on a button | the button takes the keyboard | the keyboard goes back to where typing was (`Scope.home`), unringed | AppKit and Safari: a click does not focus a button |
| 3 | Closing a layer the pointer opened | keyboard to its trigger | to the home below it | follows from 2: the trigger never had it |
| 4 | Disabled rows of a menu | reached by arrows and typeahead | skipped; still read by a screen reader | `NSMenu` |
| 5 | Modal dialog, press outside | closes it | does nothing (a flag turns it on); a popover closes | a Mac's modal window is not dismissed by a stray click |
| 6 | Cancel | Escape | Escape, and Cmd+. on a modal layer | the system's cancel |
| 7 | Context menu from the keyboard | Shift+F10, Menu key | none by default | no such key on a Mac; VoiceOver has its own |
| 8 | Reaching toasts | F6 | no default chord (F6 is a media key); they are last in the Tab order, and an app may bind one | names of keys |
| 9 | Text in a field | the browser's keys | `ui`'s field: Home and End, Option and Cmd arrows, Ctrl+A/E/K | how text is edited |
| 10 | Scroller | shows on hover, hides 600 ms after | shows while scrolling, lingers 1.2 s, thumb at least 28 pt | the system's overlay scroller |
| 11 | Motion | none of its own | what the pointer opened comes, what a key opened is there at once, all goes at once | the kit's look, not behaviour |
| 12 | Extra keys ours has and UI SDK lacks | radio: no Home, End | kept | they contradict nothing |
| 13 | The ends of a menu | the arrows go round | they stop; Home, End, Page Up, Page Down, and Cmd or Option with an arrow go to an end | `NSMenu` |
| 14 | Escape in a menu inside a menu | closes that one | closes them all; Left closes that one | `NSMenu` |
| 15 | A row that turns on or off | the menu stays | it closes, as at any row; taken by Space it stays, to turn another | `NSMenu` closes; Space is the one key in it no Mac habit is tied to |
| 16 | The ends of a list; a row disabled in it | the arrows go round; reached | they stop there; passed | `NSTableView` |

Rows 13 to 15 were settled at step 4 by asking `NSMenu` itself (a menu tracked by a small program that posts its own
keys, macOS 26): the arrows, Page keys, Cmd and Option arrows, Escape, letters, Space, Tab, rows that are off, one
that holds a menu.

Not exceptions, though a Mac differs. Tab closes a menu and goes on (`NSMenu` lights its last row, which nobody
is taught and which would leave no way out by Tab). A letter typed again after a rest goes to the next row that starts
so (`NSMenu` goes to the first again), and letters no row starts with light nothing (`NSMenu` lights the nearest by the
alphabet, which means nothing in a menu that is in no order). Tab stops at every control (a Mac by default
only at fields). In each UI SDK's way does what the Mac's does and more.

## 3. The table

Every component and utility of UI SDK. `[=]` same (checked in our source or its test), `[≠]` different and
ours is to follow, `[ours]` different and ours stays (the number is §2's), `[∅]` missing, `[no]` not to be copied (§7). "ui" marks what Blood's `ui` cannot do
yet (§8).

### 3.1 Utilities

| UI SDK | Ours | Behaviour by behaviour |
| --- | --- | --- |
| Modality, focus ring | `prim.Focus`, `Root.ring_at` | [=] ring only where the keyboard brought focus, never round text, none in a window behind · [=] focus moved by code is ringed only if a key caused it · [ours 2] a press leaves no focus on a button · [≠] a key pressed after a pointer's focus should ring it (browsers do; ours never) |
| Roving focus | `prim.group`, `select_on_arrows`, `roving_index` | [=] **one Tab stop a composite** · [=] entering lands on the remembered or the chosen item · [=] arrows by axis, Home, End, round · [=] `loop` off stays at the end (`roving_index` always goes round) [≠] · [=] Left and Right swap right to left · [∅] a disabled item that still takes the keyboard · [=] a field in a group keeps its caret keys until its end (`prim.arrows_leave_field`) · [=] arrows with Option, Ctrl, Cmd left alone |
| Typeahead | `prim.Menu` | [=] buffer of 500 ms · [=] one letter looks after the lit row, more from it · [=] the same letter again steps on · [=] Space joins a running buffer · [=] at a label's start, disabled skipped · [=] accents folded (`prim.fold`) |
| Layers: Escape | `prim.Layer`, `dismiss`, `root`, `over` | [=] innermost only, a press a level · [=] a modal one keeps it from what is under · [∅] something inside may take Escape first (a field with text) by rule, not by luck of binding order · [∅] not while composing text |
| Layers: outside press | `prim.Popup`, `Layer.out` | [=] menus, popovers: on press **down** · [=] non-modal popover: the press also reaches what it hit · [=] a menu swallows it · [≠] a dialog counts the whole click, so a selection dragged out does not close it · [=] one press closes every non-modal level |
| Layers: reasons | `prim.Why` | [=] every close says why (Escape, outside, focus left, window behind, item taken, trigger) · [∅] a layer that may not be dismissed, and its refused attempt told |
| Layers: focus | `Focus.sync`, `Opened` | [=] opened by key: home ringed; by pointer: unringed · [=] closed: back to the opener when a key opened it, or it is text one was typing in, and it is still there · [ours 3] pointer-opened: to the home below · [=] modal: Tab **goes round inside** · [=] non-modal: Tab leaving closes it (`FocusOut`) · [=] window behind closes menus · [=] where focus first lands: an autofocus mark (`prim.autofocus`), else the first control, a group's being its one stop; with neither nothing in it (theirs: the panel) · [∅] opener gone: what had the keyboard before · [=] closing a parent closes its children |
| Hover intent | `Root.tip`, `TIP_MS`, `TIP_WARM_MS`, `Layer.rest` | [=] tooltip after 600 ms · [=] warm window 400 ms after one closed · [=] the next in the window at once · [=] keyboard focus shows it at once · [=] a press hides it until the pointer leaves and returns · [=] Escape hides it and closes nothing else · [=] the window going behind hides it, and coming back does not bring it · [=] a submenu after 100 ms · [=] a popover after 300 ms, gone at once (`Manner.Peek`) · [∅] a hover card, 600/300 · [≠] a key pressed on its control hides it (ours: a press does; Enter that a button takes is not seen by the root) · [=] the bridge: trigger and panel each 4 pt larger, the pointer may cross between · [=] the safe triangle for submenus |
| Placement | `prim.place_at`, `place` | [=] four sides, three alignments · [=] flips only to the opposite side · [≠] only when that side overflows strictly less (ours: when it does not fit and the other has more room; same in effect, hold it by a scenario) · [=] shifts inside 8 pt of the edges · [≠] never shifted off its anchor · [∅] lies over its anchor when neither side fits · [=] a menu's height capped to its room, scrolling inside · [=] sides named by reading direction (`place_at`'s `rtl`) · [∅] an arrow |
| Presence, reduced motion | `kit/motion`, `FrameIn.still` | [ours 11] · [=] under Reduce Motion nothing moves |
| Announce | `Root.announce`, `FrameOut.announcements` | [=] a polite and an assertive channel, what comes in one frame said as one · [=] "N results" 500 ms after typing rests · [=] "Loading" after a second pending · [=] a toast is said as it comes to show; a field's error is a live region |
| Selection of several | `prim.Listing` | [=] one, turned beside the rest (Command, or Space in a list of checks), extended from an anchor, all and none again · [=] a range begun anew lets the last one go, with Command keeps it |
| Shortcuts | `keys.on`, `keys.bind`, `keys.label` | [=] a modal layer holds the window's keys · [=] a chord shown on a menu row and read with it · [∅] a row's chord runs it while its menu is closed · [∅] typing in a field stays typing |
| Virtual lists | `prim.visible_rows`, `Column`, `virtual_list` | [=] only rows in view built, a few past each edge · [=] rows of any height · [=] Home, End, typeahead over rows not built (`listbox`: the row the keyboard is on is always built) · [=] place and count told for each row · [≠] a key's highlight scrolls into sight, a pointer's does not (`Root.reveal` is called for both) |
| Drag | `prim.Dock`, `on_drag` | [=] a threshold (ours 4 pt, theirs 3) · [=] Escape calls it off, value back · [=] ends when the window goes behind · [=] hold to repeat: 400 ms, then every 60 |
| Number steps | `prim.Steps`, `prim.step_key` | [=] step, large step (×10), Home and End, snapping to a grid counted from the least |
| Change, controlled state | messages | [=] the app decides every change (always controlled) · [≠] the message says why |
| Direction | `v.rtl()` | [=] groups, trees, menus, dividers, sliders, calendars and placed panels turn |
| Text match, fuzzy | `prim.fold`, `prim.Finder` | [=] accents and case folded, a word's start before its middle |
| What a search found, marked | `matched_text`, `Row.found` on `prim.found_in` | [ours] every place, by the search's own rule, the words not moving; the "…" when it is in the part cut away; none in a script whose letters join |
| Dates | `prim.DateWords`, `prim.Calendar` | [=] a day typed as people write it, months and days in the app's words |
| Forms, server render, top layer, agent bridge, find-in-page, sheets, Android Back | | [no] |

### 3.2 Components

| UI SDK | Ours | Behaviour by behaviour |
| --- | --- | --- |
| Button | `button`, `chip` | [=] a press is down and up on it; let go away, nothing · [=] Space and Enter press it · [=] Enter once on key down with no repeat · [≠] Space on key up (ui) · [ours 2] · [∅] disabled yet a Tab stop (an option) · [=] pending: busy, refuses a second press, "Loading" after 1 s · [=] disabled: no stop, no press, read as dimmed |
| Toggle, toggle group | `toggles`, `State.on` | [=] read as on or off · [=] a group is one stop; arrows move and never press · [∅] may be unpressed or not |
| Checkbox | `checkbox` | [=] Space toggles · [=] **Enter never toggles**: it is the window's (a dialog's default) · [=] mixed, and a press on it checks · [=] read as checked, unchecked, mixed · [∅] read-only |
| Switch | `switch` | [=] Space · [=] Enter, as the checkbox · [=] no drag on the thumb · [∅] read-only |
| Radio group | `radio_group` | [=] arrows on both axes move and pick, round · [=] disabled skipped · [=] one stop: the picked one, else the first · [=] Enter never picks · [ours 12] Home, End · [∅] right to left · [=] the keyboard follows the pick |
| Segmented control | `segments` | [=] it is a radio group: arrows pick, one stop, Space picks · [∅] a segment disabled |
| Input | `text_field`, `search_field` | [=] typing, caret, composing · [=] a Clear button, keyboard stays · [=] a name apart from its placeholder · [∅] Escape empties a filled field that has Clear · [∅] read-only |
| Field, label | `labelled` | [=] label, hint, error (live) · [=] an invalid look · [∅] a press on the label focuses the control |
| Select | `select` + `menu` | [=] Enter, Space open · [=] Down, Up open (on the chosen); Home, End open on first, last · [=] letters on a closed one pick without opening · [=] opens on the chosen row · [ours 13] Down, Up, skipping disabled; Home, End · [=] Page Up, Page Down are first, last · [=] Enter, Space take; Escape closes, keyboard to it · [=] Tab closes it · [=] press, drag, release: 200 ms or 4 pt · [=] the pointer lights the row under it; a still pointer does not · [∅] several at once |
| Menu | `menu`, `menu_button` on `prim.Menu` | [=] opened by the pointer: nothing lit, as the press goes down · [=] by a key: the first · [=] Up on its button opens on the last · [ours 13] Down, Up, Home, End, Page keys · [=] Enter, Space · [=] typeahead (above) · [=] Tab closes · [ours 4] · [=] taking a row closes and the keyboard returns · [=] chord hints · [=] submenus: Right and Left, after 100 ms under the pointer, the safe triangle · [ours 14] Escape · [ours 15] checkbox and radio rows · [=] a press held and let go on a row · [∅] rows read as menu items (ui) |
| Context menu | `context_menu`, `prim.context` on `prim.Menu` | [=] a secondary press, Control-click, Shift-F10, and Control-Return as the Mac has it · [=] at the pointer with nothing lit, by a key under the thing with the first lit · [=] all of the menu's · [=] the press may be held and let go on a row; let go where it went down it stays · [=] a secondary press elsewhere goes to what is there |
| Listbox | `listbox`, `prim.Listing` | [=] one stop, at the row left or the one chosen · [=] arrows, Home, End, Page = 10 rows, typeahead · [=] what the arrows come to is chosen, or, in a list of checks, not · [=] several: Shift+arrows, Shift+Space, a press with Shift or Command, Cmd+A · [ours 16] · [=] a row taken by Enter or a double click where rows open · [≠] read as an option (ui) |
| Combobox, command | `combobox`, `command_dialog` on `prim.Finder` | [=] the keyboard stays in the field, arrows light rows and go round, Page = 10 rows, Home and End are the caret's · [=] the pointer lights rows, a still one does not · [=] Escape puts the chosen one back · [=] "2 results" once typing rests, the row lit as a key moves to it, "removed" for a chip · [∅] autocomplete, whose value is its text |
| Trigger menu (a list at the caret for @ and /) | none | [∅] later, on `prim.Finder` |
| Tabs | `tab`, `tab_strip` (document tabs) | [=] one stop: the chosen tab; arrows move and choose; Home, End; Delete closes · [=] read "title, tab, 2 of 5", chosen · [=] tabs with panels (`tabbed`), automatic or by Enter; Tab goes from the tab into its panel · [ours] dragging, splitting, closing (UI SDK has none) |
| Toolbar | `toolbar`, `rule_up` | [=] one stop, arrows never press, round · [=] a field in it keeps its keys but at its text's ends |
| Tree | `tree`, `prim.Listing` | [=] one stop; Up and Down through the rows that show, ends not passed · [=] Right opens, then goes in; Left shuts, then goes out · [=] with Option all under it · [=] * opens every row beside · [=] typeahead, Home, End · [=] level, open or shut, and place read, in words (ui) · [no] lines dragged about in it, until an app asks |
| Popover | `popover` | [=] Escape, outside press · [=] a trigger that toggles and says expanded · [=] Tab flows in and out; leaving closes · [=] opening on hover, which takes no keyboard; a press then keeps it |
| Dialog | `dialog` | [=] Escape closes, keyboard back to its opener · [=] read as a dialog by its title · [=] one over another, Escape the top · [=] Tab round inside · [=] first focus by rule · [ours 5] · [ours 6] · [=] not modal (`dialog_beside`) · [=] a close that waits on work (`Popup.busy`) |
| Alert dialog | `confirm` | [=] never closed by a press outside · [=] the safe button first · [=] Escape answers no · [≠] read as an alert (ui) |
| Drawer | none | left out: on a Mac a sheet that must be answered is a `dialog`, and what stands at an edge is the `sidebar` |
| Tooltip | `tooltip`, `tip_layer` | timing above · [=] never takes the keyboard · [=] one at a time · [ours] not read by itself: the control's own name says it; **every control of the kit takes a name of its own, so none is named by its tooltip alone** |
| Hover card | none | [∅] |
| Toast | `toasts`, `Root.toast` | [=] 5 s · [=] a close button · [=] polite, and [=] an error breaks in · [=] pauses under the pointer, with the keyboard in it, with the window behind · [Sonner] any number, three deep behind the newest, spread out under the pointer or the keyboard · [=] Escape on a focused one dismisses it, and the keyboard goes to the next, or back where it was · [ours 8] · [Sonner] an action · [Sonner] one that loads stays, and becomes its result |
| Accordion, collapsible | `accordion`, `collapsible` | [=] Enter and Space, no arrows · [=] what closes under the keyboard gives it to its line · [ours] opens by its height, turned round where it is |
| Slider | `slider`, and `audio_bar`'s scrubber, on `prim.Slider` | [=] arrows, Page keys, Home, End · [=] a press beside the thumb brings it · [=] Escape in a drag puts it back · [∅] read as a slider (ui) |
| Calendar, date picker | `calendar`, `date_picker` | [=] the keys of a grid of days · [=] the month said as it turns |
| Number input | `number_field`, `prim.Number` | [=] Up, Down, Shift and Page for ×10, Option for ÷10, Home, End · [=] a button held goes on, and rests while the pointer is off it · [=] one Tab stop · [=] what is typed is read on Enter or as the keyboard leaves, into the range · [no] the wheel, which theirs has off · [no] scrubbing its label, and grouped thousands, until an app asks · [∅] Shift with a press on a button (ui: a drag says no modifiers) |
| Progress | `progress` | [=] value and name read · [=] indeterminate |
| Meter | `meter` | [=] its name, and its value in the app's words · [≠] read as a group (ui has no such role) |
| Separator | `rule`, `separator` | [=] |
| Scroll area | `faded_scroll`, `prim.scroller` | [=] wheel and keys as the system's · [=] thumb drag · [=] stick to the end (`pin_end`) · [ours 10] · [=] a press on the track pages toward it, again while it is held (only while the scroller shows, as the system's) · [=] Escape while dragging the thumb puts it back |
| Resizable | `divider`, `prim.Divider`; `prim.seams` in a dock | [=] arrows step, Shift a larger step · [=] double click evens · [=] named and valued for a screen reader · [=] Home, End to least and most · [=] Enter collapses and restores · [=] collapse past halfway when dragged · [=] Escape puts a drag back · [ours] `pane` gives a little past its limits, and springs · a dock's own keep to the first three: its panes fold by closing |
| Avatar, card, breadcrumb, textarea | `avatar`, `card`, `breadcrumb`, `textarea` | [=] a textarea takes Tab as the way out and grows with its lines |
| Date input, time input (segments) | none | [∅] |
| OTP, token input, password, file input, rating, stepper, pagination | none | [no] until an app asks (§7) |
| Menubar, navigation menu | none | [no] |
| Carousel, timeline, waterfall, colour picker, image cropper, preferences | none | [no] |

Ours and not UI SDK's: the dock (tabs and splits), text selection across blocks and across the texts that read on
from one to the next (which the parity table therefore does not hold, but the kit's own tests), the editor, Markdown, the
image viewer, the question card. They keep their behaviour and join the family of §4.

**Counts** (marks in the two tables above): 187 same, 12 different and to follow, 18 different and ours stays, 28 missing, 7 rows not to be copied. The parity table has 134 scenarios, all held, and 7 of them hold ours to the Mac.

## 4. The composition

### 4.1 What there is

Four shapes for one job:

| Shape | Who | In `update` |
| --- | --- | --- |
| a message enum, `on`, a result enum | `Dock`, `Markdown` | `a.root.dock.on(a.tiles, e)` → `DockDid` |
| a struct the app wraps, each with its own verb | focus (`FocusUpdate` → `Root.on`), selection (`Press` → `Root.press`), a thumb (`Scrolled.drag`) | three messages, three verbs |
| closures an event, the state the app's | menu (`step`, `take`, and `menu_lit` by hand), radio (`pick`, and `root.give` by hand), tabs, `roving` | the app repeats the component's work |
| only in the frame | tooltips, toasts' clock, field presses, scrolls | nothing |

`Root`, `Focus`, `Layer` and `place_at` are the right floor and stay. What is wrong is above them: a behaviour
that remembers something between two events (a highlight, a typeahead buffer, what opened it, where a drag began)
has nowhere to keep it, so the app keeps it and each app does it again.

### 4.2 The rule

> **A behaviour that remembers is one value. It has one message enum, one `on`, one result enum, and its draw
> call takes one `wrap`. A behaviour that remembers nothing sends the app's own message. There is no third way.**

`Dock` is already this; it is the model, not a new abstraction.

| Part | Name | Is |
| --- | --- | --- |
| value | `prim.X` | the state, in the app's struct; its model names no `ui` where it can |
| message | `prim.XMsg` | what the view sends; **carries its reason** (`prim.Why`) |
| update | `x.on(move msg, …) -> prim.XDid` | applies it; says what the app must know (`Took`, `Closed { why }`, `Changed`, `Committed`), `Nothing` otherwise |
| draw | `x_keys(mut v, x, …, wrap)` in `prim`; the kit's `x(mut v, key, x, …, t, wrap)` over it | binds keys and pointer, no look / the look |
| frame | `Root.frame`, from marks | no behaviour has a frame call of its own (`Markdown.frame`, `Column.frame` stay until they can go) |

Refusing a change is not passing its message to `on`: `Msg.Pop { e } if e.why() == .OutsidePress && a.dirty => {}`.
That is UI SDK's `details.cancel()` in a world that is always controlled, and needs no flag on any component.

`prim.Why`: `TriggerPress, ItemPress, ClosePress, OutsidePress, EscapeKey, FocusOut, WindowBlur, ListNavigation, ItemHover,
InputChange, ClearPress, Shortcut, Back, Drag, StepKey, TrackPress, Swipe, HandlePress, HandleKey, Imperative`.

### 4.3 The values, each with its users

| Value | Remembers | Users (two at least) | Replaces |
| --- | --- | --- | --- |
| `prim.Root` + `RootMsg { Turn, Off, Press, Thumb, Untoast, ToastAct }` | as now | every app | `Msg.Focused` + `took`, `Msg.Press` + `press`, the thumb's and the toast's own messages: one `Msg.Root { e }`, one `a.root.on(e, mut c)` |
| `prim.Typeahead` | the letters typed and when | menu, select; listbox, tree | `ui.kit.MenuState.typeahead` |
| `prim.Popup` | open, what opened it and how (key, pointer, hover), its anchor | menu, select, popover, combobox, date picker, dialog, drawer | the app's open flag, its `Layer` literal (`popup.layer(manner, root, from, wrap)`), the anchor lookup |
| `prim.Menu` | its `Popup`, the row lit in each panel open, `Typed`, the pointer's way | menu, context menu, select | `ui.kit.MenuState`, `menu_opened`, `menu_opened_at`, `menu_lit`, four messages |
| `prim.Listing` | the row the keyboard is on, those chosen, where a range began, `Typed` | listbox, tree | |
| `prim.Finder` | text, hits, highlight | command, combobox | gets `FinderMsg`, `on`, `FinderDid` as the rest |
| `prim.Slider` | which thumb is held, where the drag began | slider, the audio scrubber, a seam outside a dock | `segments`' and the scrubber's `seek` closures |
| `prim.Dock` | as now | | nothing |

No value for: button, checkbox, switch, collapsible, accordion (the open set is the app's; one message with a
`Why`), dialog's body, tooltip (the root's clock). They remember nothing.

`Layer` loses `close: Msg` for a message a reason: `esc` and `out`, and `left` and `away` where the keyboard or the
window going closes it. `popup.layer(manner, root, from, wrap)` makes it while the popup is open, by one of five manners:
`Popover`, `Peek` (a popover the pointer opens too), `Menu`, `Dialog`, `Beside` (a dialog the page goes on working under). `from` is the control it hangs from: Tab goes from there into a popover and past its last
control out of it, and on from there past a menu; and a layer whose `from` leaves the window closes, which is all that
closes a parent's children. `Layer { scope, on_escape: esc, on_outside_press: out }` by hand still works for an app's own panel. `Root.frame` finds the presses outside, the
keyboard gone and the window behind, once a frame, innermost first; `FrameOut.sends(layers, wrap)` is what the loop
hands `update`. A press on nothing, or on a menu's surroundings, is told by the surface under the panel (`RootMsg.Off`), so a
click quicker than a frame is not missed. A reason is told once: an app that keeps it to itself keeps the layer open.

The keyboard goes, as a layer opens, to what in it is marked `prim.autofocus(mut v)`, else to its first Tab stop: the root finds it, so
no app names it. A `Peek` that is closed is among the layers too, as one that `waits`, last: the root times the pointer over its
`from` and says `near`. One `Beside` is a level only while the keyboard is in it: Escape then is its own, and else goes past it.
A popup that is `busy` refuses every way out until the app calls `done()`; a close asked for meanwhile is dropped and not kept for
later, as theirs is.

One Tab stop a composite, while `ui` has no way to take a control out of the Tab order (§8): what holds the items
is marked `prim.group(mut v)` and the chosen item `prim.current(mut v)`. A window's own binding comes before
`ui`'s Tab (`step.blood`, `input_begin`: the focused control's `on_key`, then `View.key`, then `ui`'s own; held by
`group_tests.blood`), so where a frame shows a group `prim.root` binds Tab and Shift+Tab and goes straight to the stop there
would be, from the list `Root.frame` read: nothing lands on the way, so there is nothing to hide. `prim.over` binds
the same over a dialog, whose scrim gates the window's keys. An app that binds Tab itself keeps it. A screen
reader finds every item as before. When `ui` gains the switch, the binding goes and `group_stops` with it.

The arrows are of two kinds. Where they pick (radios, segments, tabs, tiles) each item binds them to the app's
own message (`prim.select_on_arrows`) and the root moves the keyboard to the item that is `current` in the next frame, so a pick refused
keeps it. Where they only move (toggles, a toolbar) the group says so (`prim.group(mut v, .Some(.Across))`) and the root binds
them. Neither needs a value, and there is no `prim.Rove`: what a menu remembers beyond its popup is one highlight a panel and
the letters typed, and the second is a value of its own (`prim.Typeahead`) that a listbox and a tree take as it is.

Right to left `ui` mirrors what every box holds, a box's padding with it. So what stands at a place in window points (a panel, a
tooltip, the ring, a dock's panes) is in a box that reads left to right (`prim.placed`), and what is in it reads as the page does. An arrow is
turned where it is heard (`prim.rtl_key`), so `roving_index`, a menu and a tree know only on and back. A dock keeps its panes and tabs where they
were put, and its arrows and drags with them: UI SDK has none to follow, and a split a person made at the right is at the right.

A menu is one flat list: a row that holds a menu is followed by its rows, `depth` 1 more (Blood has no type that holds a list of
itself in an enum's payload, and a flat list needs no path to say which row was taken). The keyboard stays on the first panel's
rows however many are open, so Tab, Escape and the window behind are asked of one layer, whose `beside` are the panels a press
is inside of. What waits for the pointer to rest is `Layer.rest`, a message with a number and a time, kept by the root's clock.

### 4.4 Three of them, before and after

**A select.** Before (as `kit/base_tests.blood` wires it):

```text
// state            menu: ui.kit.MenuState, size: u64
// messages         Open, Close, Step { s: ui.kit.MenuState }, Take { i: u64 }
fn layers(s) { if s.menu.open { out.push(prim.Layer { scope: prim.Scope { root: panel_id(root, "menu"), home: menu_home(root, "menu") }, close: Msg.Close }) } }
// draw
select(mut v, "select", "Size", name(s.size), "Choose…", s.menu.open, 160.0, .Some(Msg.Open), t)
if s.menu.open { if s.root.rect(root.child("page").child("select")) is .Some(anchor) {
    menu(mut v, "menu", anchor, vp, s.root, sizes, s.menu, 180.0, t.body, t, { m => Msg.Step { s: m } }, { i => Msg.Take { i } }) } }
// update
Msg.Open => { s.menu = menu_opened_at(sizes, s.size); menu_lit(mut s.root, root, "menu", s.menu) }
Msg.Close => s.menu = ui.kit.MenuState {},
Msg.Step { s: m } => { s.menu = m; menu_lit(mut s.root, root, "menu", m) }
Msg.Take { i } => { s.size = i; s.menu = ui.kit.MenuState {} }
```

After:

```text
// state            size: prim.Menu, chosen: u64
// messages         Size { e: prim.MenuMsg }
fn layers(s) { prim.layers([menu_layer(s.size, root, "size", { e => Msg.Size { e } })]) }
// draw
select(mut v, "size", "Size", s.size, sizes, s.chosen, 160.0, t, { e => Msg.Size { e } })          // in the page
select_menu(mut v, "size", s.size, sizes, s.chosen, vp, s.root, t, { e => Msg.Size { e } })        // in the root stack
// update
Msg.Size { e } => if s.size.on(move e, sizes, mut s.root) is prim.MenuDid.Took { at, .. } { s.chosen = at }
```

The closed select's arrows and letters, the highlight, the reveal, the reasons and the return of the keyboard
are the value's, once.

**A radio group.** Before: `radio_group(mut v, "radio", "Size", names, s.radio, t, { i => Msg.Pick { i } })`
and in `update` `Msg.Pick { i } => { s.radio = i; s.root.give(radio_id(root.child("page").child("radio"), i)) }`,
every radio a Tab stop. After: the same draw call, and
`Msg.Pick { i } => s.radio = i`. A radio group remembers nothing but what the app already holds (the picked
one is the current one), so it has no value: the root moves the keyboard to the group's current item itself.

**A confirm.** Before: `asking: bool`, messages `Yes`, `No`, a `Layer` literal with `confirm_home`, `close: Msg.No`.
After: `ask: prim.Popup`, one message `Ask { e: prim.PopupMsg }`, `s.ask.layer(…)`,
`confirm(mut v, "sure", "Delete it?", s.ask, t, { e => Msg.Ask { e } }, yes: "Delete")`, and
`if s.ask.on(e) is prim.PopupDid.Closed { value: 1, .. } { delete() }`: Escape, Cmd+. and the
Cancel button arrive as `Closed` with their own reasons, and the keyboard's return is the popup's.

## 5. Tests that hold parity

One table of scenarios, written once as data, run against every specimen of a pattern. The twin of UI SDK's
`mount(…).keys(…)` and `checkPattern(root, pattern)`.

**Where.** `probe/parity.blood`: `Pattern`, `Step`, `Expect`, `Scenario` and the runner; `probe/scenarios.blood`:
the table; `examples/tasks/specimens_tests.blood`: a bench **with state**, one specimen a component, each wired as an
app would, between two buttons ("Before", "After"). A specimen is told by its words (what opens it, its items in
their order, its field) and not by marks in the kit: the parts are then found by role and name, as a person and a
screen reader find them, and nothing ships that only a test reads. `check.sh` fails while a component that takes a
message is not named on the bench, or in its list of those that need not be, with why.

```text
pub enum Step { Key { chord: str }, Press { on: Part }, Down { on: Part }, Up { on: Part }, Hover { on: Part },
                Secondary { on: Part }, Wait { ms: u64 }, To { on: Part }, Away, Front }
pub enum Expect { Focus { on: Part }, Ring { on: bool }, Open { is: bool }, Lit { at: Option<u64> }, Chosen { at: u64 }, On { is: bool },
                  Value { is: str }, Did { what: str }, Nothing, Sent { why: prim.Why }, Said { text: str },
                  Shows { text: str, is: bool }, Above { is: bool }, Inside }
pub struct Leg { steps: Vec<Step>, then: Vec<Expect> }
pub struct Scenario { id: str, of: Vec<Pattern>, from: str = "", legs: Vec<Leg>, todo: str = "", but: Vec<(str, str)> = [], mac: str = "" }
```

What is open, lit, chosen and valued is read **from what a screen reader is given** (`probe/read.blood`), so a
scenario fails when the roles and states are wrong even if the pixels are right. `Sent` is a reason (`prim.Why`) and
so is asked only of what remembers (§4.2); what does not is asked what the app was told (`Did`). A scenario with
`todo` (or `but`, for one component of several) must fail and names the step that will make it pass; the gate fails
when one passes (delete the word) and when one without it fails. So the table is whole from the first day and the
words only shrink. `from: "rtl"` stands the bench mirrored. `mac` is said where the scenario holds ours to the Mac against UI SDK, and what the Mac does. The rows below are the plan; the table in the code is
what holds.

| id | Pattern | Steps | Then |
| --- | --- | --- | --- |
| group-one-stop | every composite | Tab, Tab | focus left the group after one stop |
| group-enters-current | radio, tabs, segments, toggle group | chosen is 2; Tab | focus on item 2 |
| group-arrows | the same | Tab, Right, Right, Right (3 items) | focus round on item 2's start; ringed |
| group-ends | tabs, toolbar, listbox, menu | Tab, End, Home | last, then first |
| group-rtl | every across composite | Rtl; Tab, Left | what Right does left to right |
| group-press-no-ring | every composite | Press item 2, Right | item 3 focused; ring only after the key |
| radio-arrow-picks | radio, segments | Tab, Down | Chosen next; Sent ListNavigation |
| radio-enter-not | radio, checkbox, switch | focus it, Enter | nothing chosen or toggled |
| check-space | checkbox, switch | focus, Space | toggled; Sent ItemPress |
| toggle-arrows-never-press | toggle group, toolbar | Tab, Right | focus moved, nothing pressed |
| button-let-go-away | every pressable | Down on it, Up away | nothing sent |
| button-disabled | every pressable | Tab round; Press it | no stop, nothing sent, read as dimmed |
| menu-key-opens-first | menu, select | focus trigger, Enter | Open; Lit 0 (select: the chosen); Focus Panel |
| menu-up-opens-last | menu | focus trigger, Up | Lit last |
| menu-pointer-opens-none | menu, context menu | Press trigger | Open; Lit none; no ring |
| menu-arrows-stop | menu, select | open, Home, Up; End, Down | Lit first; Lit last (§2.13) |
| menu-skips-disabled | menu | open, Down past a disabled row | lit the one after (§2.4) |
| menu-page | menu, select | open, Page Down, Page Up | last, first |
| menu-typeahead | menu, select, listbox, tree | open, "d", "e" within 500 ms | the row starting "de" |
| menu-typeahead-cycle | the same | "s", "s" | second row starting with s |
| menu-typeahead-rests | the same | "d", Wait 600, "e" | the row starting "e" |
| menu-space-in-buffer | the same | "n", Space, "f" | "New File", not taken |
| menu-take | menu | open, Enter | closed; Sent ItemPress; Focus Trigger |
| menu-check-stays | menu with a checkbox row | open on it, Space | still open; toggled |
| menu-escape-all-levels | menu with a submenu | Right, Escape | closed whole; Focus trigger (§2.14) |
| menu-left-closes-sub | the same | Right, Left | the same |
| menu-tab-closes | menu, select | open, Tab | closed; Sent FocusOut |
| menu-outside-down | menu, select, popover | open, Down outside | closed before the Up; Sent OutsidePress |
| menu-outside-swallowed | menu | open, Press a button outside | that button sent nothing |
| pop-outside-through | popover, combobox | open, Press a button outside | closed and the button pressed |
| menu-hover-lights | menu, select, command, combobox | open, Hover item 2 | Lit 2 |
| menu-still-pointer | the same | Hover 2, Down key, Still | Lit 3 |
| menu-drag-release | menu, select | Down trigger, Wait 250, Hover item 2, Up | item 2 taken |
| menu-quick-click-stays | menu, select | Down trigger, Up at once | open |
| sub-safe-triangle | menu with a submenu | Hover its row, Wait 100, move toward the submenu across a sibling | submenu still open |
| context-at-pointer | context menu | Secondary on the area | Open at the point; Lit none |
| select-closed-arrow | select | focus, Down | Open on the chosen |
| select-closed-letters | select | focus, "l" | Chosen "Large"; not open |
| layer-escape-top | every layer over a dialog | open both, Escape | only the top closed |
| layer-escape-field-first | command, a field with Clear in a popover | type, Escape | text empty, layer open |
| layer-returns | every layer | focus trigger, Enter, Escape | Focus Trigger, ringed |
| layer-returns-pointer | every layer | Press trigger, Escape | focus at home, no ring (§2.3) |
| layer-press-home, layer-click-home | every layer, the image viewer too, in a window whose home is a field | from the field, Press trigger, or a click quicker than a frame; Escape | open, no ring and nothing filled as pressed; focus on the field |
| viewer-takes-keyboard | image viewer, dialog, alert | from a field its box covers, Press trigger; Tab, Tab | focus inside it |
| dialog-tab-round | dialog, alert | open, Tab × (stops + 1) | focus on its first stop, never outside |
| dialog-first-focus | dialog | open by key | its autofocus mark, else its first control |
| dialog-first-marked | dialog | open one whose last button is marked | focus on that |
| alert-waits | alert | its yes begins slow work; Escape, Cmd+., the no, Enter | open; both buttons still Tab stops |
| peek-opens | popover on hover | Hover, Wait 250 / 100 more | closed / open, Sent TriggerHover, the keyboard where it was |
| peek-leaves | the same | from its control into it, then off both | open, then closed |
| peek-press-keeps | the same | press while it shows, leave, press | open, open, closed |
| peek-keyboard-keeps | the same | the keyboard in it, leave | open |
| peek-escape, peek-press-before | the same | Escape, or closed by a press, the pointer still there | closed until the pointer comes again |
| beside-page-works | dialog beside the page | presses outside, Escape in the page, another app | open |
| beside-tab-flows, beside-escape | the same | Tab past its last; Cmd+. in it | open, the keyboard in the page; closed |
| alert-safe-first | alert | open | Focus on Cancel; Enter answers no |
| dialog-outside | dialog, alert | Press outside | open (§2.5) |
| dialog-cmd-period | dialog, alert | Cmd+. | closed; Sent EscapeKey |
| pop-tab-leaves | popover | open, Tab past its last control | closed; Sent FocusOut; focus past the trigger |
| pop-tab-back | popover, one from a button of a toolbar too | open, Shift+Tab from its first, Tab | open, on its button; in it again |
| tip-delay | tooltip | Hover, Wait 550 / Wait 650 | hidden / shown |
| tip-warm | tooltip | show one, Hover the next within 400 | at once |
| tip-focus | tooltip | Tab to it | shown at once |
| tip-escape | tooltip in a dialog | show, Escape | tooltip hidden, dialog open |
| tip-press | tooltip | show, Press | hidden; stays while the pointer rests |
| toast-pauses | toast | raise, Hover it, Wait 6000 | still there; Away the same |
| toast-stack | toast | raise 5, Hover them | only the 5th is read; all five are |
| toast-said | toast | raise an error | Said, assertive |
| place-flips | every anchored layer | anchor at the foot | above it |
| place-keeps-anchor | the same | anchor at a corner, 280 × 240 window | inside the window and touching its anchor |
| slider-keys | slider, scrubber | focus, Right, Shift+Right, Home, End | +1, +10, least, most; Sent StepKey each, one commit a key |
| slider-escape-drag | slider, seam, scroller thumb | Down, move, Escape | value as before; nothing committed |
| slider-rtl, calendar-rtl | slider, scrubber; calendar | from right to left: Left; Up | one more, a day on; one more |
| slider-press-no-ring | slider | Press the track | thumb focused, no ring |
| number-keys, number-typed, number-enter, number-one-stop | number field | Up, Shift+Up, Page Down, Option+Up, Home, End; type; Enter twice; Tab | the steps on the grid; typed words read into the range; the second Enter the window's; one stop |
| number-hold, number-hold-off | number field | Down on a button, wait; off it; on it | one step, after 400 ms one each 60; none while off |
| divider-keys, divider-fold, divider-escape-drag | divider | Right, Shift+Left, Home, End; Enter twice; drag, Escape | 16 and 80 points, least, most; folded and as wide again; as before |
| find-keys | command, combobox | type, Down, Page Down, Home | next; ten on; caret to the start, highlight unmoved |
| find-said, find-said-anew | command, combobox (what it says selected first) | type, Wait 500 | Said "3 results" |
| combo-escape | combobox | choose, type, Escape | closed and the chosen label back, in one press |
| accordion-no-arrows | accordion | Tab, Down | focus unmoved |
| collapse-focus-out | accordion, collapsible | focus inside the panel, close it | Focus on its header |
| calendar-keys | calendar | Right, Down, Page Down, Shift+Page Down, Home | a day, a week, a month, a year, the week's start |
| calendar-said | calendar | Page Down | Said the month, politely |
| list-shift-range | listbox | Down, Shift+Down, Shift+Down | three chosen from the anchor |
| virtual-end | every long list | End | the last row built, lit, in sight, read "1000 of 1000" |
| still | everything | Reduce Motion on, run all | the same results, no frame drawn from the clock |

`probe`'s eight rules stay and run on the same specimens. `check.sh` runs both.

## 6. The steps

Each ships alone, with its scenarios turning from `todo` to held, `CHANGELOG.md` saying what a call became, and
the site's page of each component saying its keys from `site/keys.json` (already drawn from real runs).
Sizes: S about a day, M two or three, L four or five.

| # | Step | A person feels | Size | Breaks |
| --- | --- | --- | --- | --- |
| 0 | The parity table and the specimens, every scenario above in, most `todo` | nothing yet | S | nothing |
| 1 | **One Tab stop, arrows everywhere**: `prim.group`, `prim.current`, `prim.select_on_arrows`, the root's own Tab; radio group, segments (as a radio group, with keys), tab strip, toggle group, tile group on it | Tab crosses a form in a few presses; arrows work in every group | M | the app drops `root.give`; `segments(seek)` becomes `segments(pick)`; `prim.over` takes the root; `roving` goes |
| 2 | **Enter and Space**: Enter never toggles a checkbox, switch or radio and goes to the window; a button takes its own Enter first, once however long it is held; a dialog's default button; Cmd+.; pending buttons | Enter in a dialog does the dialog's thing, not the checkbox's | S | `dialog` takes its default's message; a control's message is `std.Clone` |
| 3 | **Popup, with reasons**: `prim.Why`, `prim.Popup`, `Layer { on_escape: esc, on_outside_press: out }`, outside press on the way down, press through for non-modal, Tab leaving closes, the window behind closes, parent closes children; `RootMsg` and `Root.on`; `popover` in the kit, which these scenarios need to stand on (its opening on hover waits for step 6) | a popover closes the moment the press lands, and the thing pressed is pressed; Tab goes through it; a menu lets Tab go on | M | `Layer.close`; `Msg.Focused` + `took`; `dialog`, `confirm` and `toasts` take a popup, the root |
| 4 | **Menu**: `prim.Menu`; typeahead with its buffer; Page keys; pointer opens with nothing lit; the pointer lights rows; press, drag, release; Tab closes; checkbox and radio rows; submenus and the safe triangle; the select's closed keys. Done, the context menu with them | menus feel like menus | L | `menu`, `select` signatures; `menu_opened`, `menu_lit`, `menu_home` go |
| 5 | **Hover, time, speech**: tooltip 600 / at once on focus / warm 400, Escape, window behind; toasts pause, stack, Escape, assertive errors; `Root.say` and `FrameOut.announcements`, which the app's loop gives `Window.a11y_announce`; "Loading". "N results" once typing rests (`Root.say_later`) and the month a calendar turns to. Done; other delays are a layer's `Rest` | tooltips stop arriving early; a screen reader hears results | M | the loop passes `out.said` on; `Root.toasts` is `prim.Toasts` |
| 6 | **Dialog family**: Tab round inside; first focus by rule; the popover opened by hover; non-modal dialog; a close that waits. Done; there is no drawer: on a Mac a dialog and the sidebar do its work | a dialog holds the keyboard without a flicker | M | `Popup.layer` and `confirm_home`: the home goes |
| 7 | **Values**: `prim.step_key`; the slider and a sound's scrubber on `prim.Slider`; number input with hold to repeat; a divider outside a dock with Home, End, Enter and collapse; the sidebar's edge is that divider; track press; meter. Done | arrows on everything with a value | M | `audio_bar(seek)` |
| 8 | **Lists**: listbox with several chosen; tabs with panels; toolbar; tree; keys over rows not built, place and count read. Done | long and nested lists by keyboard | L | nothing |
| 9 | **Right to left**: groups, picks, trees, menus and the panels beside them, dividers, sliders and `place_at` read `v.rtl()`; a scenario of it for each. Done, sliders and calendars with them | Arabic and Hebrew apps are not mirrored wrongly | S | `Side.After`, `Before`, `Along.Start`, `End` go by reading direction |
| 10 | Segmented date and time input, the list at the caret, hover card: only if an app asks | | L | |

Steps 1 and 2 are what a person feels in the first minute; 3 and 4 carry the composition; after 4 every new
component is cheap.

The kit has one user, which holds its own copies: nothing breaks there until it copies again, and
`CHANGELOG.md` is its migration list. `examples/tasks` and `examples/panes` move with each step (`check.sh`
fails until their copies match).

## 7. Not worth copying

| What | Why not |
| --- | --- |
| Forms: `name`, hidden inputs, native validation, reset, restore, implicit submit | an app's `update` holds the values; there is no document to submit. What remains is Enter going to a dialog's default (step 2) |
| Uncontrolled state, `defaultValue`, controllers | `update` is the one owner; a controller is a message |
| Server rendering, hydration, typed-before-hydration | a window |
| Top layer, portals, `container`, inert, scroll lock | `ui` draws overlays itself; a scrim already takes the presses |
| Sheets on small touch screens, long press, Android Back, edge swipes | no touch on a desktop. |
| Find-in-page opening panels, link-rendered items, `render` | no page, no links to follow |
| The agent bridge, WebMCP | another project |
| Menubar | a Mac app has the system's |
| Navigation menu, pagination, carousel | a web site's furniture |
| Timeline, waterfall, colour picker, image cropper, rating, stepper | large, special, no user here |
| OTP, password, file input, token input | no user here; a Mac has its own Open panel and password field |
| `preferences` | `flow.Kept` |
| Its fallback fonts for week starts and its own date parser | the system's locale |

## 8. What `ui` has to give, or `inside.blood` to stand in for

| Need | For | Until then |
| --- | --- | --- |
| A control that is pressable and read but no Tab stop | one stop a composite | the root's redirect (§4.3) |
| Roles: menu and its items, tab list, list box and option, combo box, tree, alert dialog, tooltip; an active row; an assertive region | a screen reader hearing what a thing is | buttons with their state and a name that says the kind ("…, tab, 2 of 5") |
| Key up | Space on release, a slider's commit on release (`on_input` hears `KeyUp`, but a Space let go on a control the keyboard came to meanwhile would press it) | act on key down; commit after the frame with no key |
| `on_click`'s Enter before the window's `View.key`, once a press | a button's Enter is its own in a window with a default | `prim.button_keys`: an input handler on the control that has the keyboard |
| A control that takes Space and leaves Enter | a checkbox | `prim.toggle_keys` and an Enter of the root's that does nothing |
| The keyboard for a control wholly under a panel (`ui` takes it away and gives it to none there) | Tab going on from a menu or a popover that lies over what comes next | the root closes the panel and asks for the control again until it has it |
| A press that is both heard and passed on (`Reply` sends, takes or passes) | a popover that closes and lets the press through | `Root.frame` reads the press from what `ui` keeps |
| A binding for any letter | typeahead | a binding a first letter, as now, plus the buffer's letters |
| A secondary click, and hover entering and leaving | context menus, hover intent | `on_input`'s raw button; polling |
| Announcing from `update` | results, loading | `FrameOut.announcements` through the loop |

## 9. For the owner to decide

| # | Question | Default taken here |
| --- | --- | --- |
| 1 | A modal dialog and a press outside: close (UI SDK) or not (a Mac)? | not; a flag closes |
| 2 | Disabled menu rows: skipped (a Mac) or reached (UI SDK)? | skipped |
| 3 | A press on a button keeps the keyboard where typing was (ours, a Mac) or takes it (UI SDK, Chrome)? | ours |
| 4 | A chord to reach toasts | none |
| 5 | Shift+F10 or Ctrl+Return for a context menu from the keyboard | none |
| 6 | Tooltip delay: UI SDK's 600 ms, ours 450, or a Mac's (well over a second)? | 600 |
| 7 | Keep Home and End in a radio group (UI SDK has none)? | keep |
| 8 | Break `Layer.close` and `Root.took` now, or keep aliases for a release? | break them: nobody outside uses the kit |
| 9 | Follow UI SDK's next beta where it changes a default (the combobox lights its first match)? | yes |
| 10 | Step 10 (segmented dates, the caret list, hover card) | not until asked |

## 10. Not verified

- Nothing of UI SDK was run: its behaviour is from its docs and from reading its compiled source, parts of it
  only by search. About sixty of its ninety-five queued changes were not read.
- Our kit's tests were read, not run (`prim`'s ran). No VoiceOver was listened to, on either side.
- Whether a held key reaches `on_input` as a repeat was read in `ui`'s Mac shell and tested as a function, not
  with a finger on a key.
- That a list on the Mac (`NSTableView`) passes a row that cannot be chosen and stops at its ends is habit, not asked of it as
  `NSMenu` was.
