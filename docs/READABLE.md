# Readable: the working plan (removed when the pass is done)

## Why the code is hard to read

1. **The prose.** Comments are written in an indirect, literary English: "whether box holds the point",
   "for all that is asked of it", "the one it is on", "what it hangs from". A reader has to translate each
   sentence back into the UI term everybody knows (focus, hover, Tab stop, trigger, popover, viewport).
2. **Private vocabulary.** Names follow the prose, not the field: `came`, `took`, `hung`, `lit`, `rove`,
   `shown`, `sheet`, `marks`, `near`, `anew`, `heard`, `kids`, `was`.
3. **Density.** Whole `if`/`else` chains, loops and style records on one line of 200 to 400 columns; several
   statements on one line; expressions nested four deep with no named step.
4. **One-letter names** in functions of 30 lines and more (`s`, `m`, `k`, `g`, `w`, `e`, `d`, `x`).
5. **Positional calls.** Functions with 8 to 12 positional arguments, several of the same type, so a call
   site says nothing: `button(mut v, "go", "", "Add", .Primary, .Default, .Some(m), t)`.
6. **Doc comments that are one paragraph of everything**: the rule, the exception, the history and the
   look in a single 6-line sentence, with the one fact the reader wants somewhere in the middle.
7. **No map of a file.** Files with several subjects and no heading that says what is in them or where to
   start reading.

## Rules applied

1. A doc comment starts with one short plain sentence that says what the item is or does. Details follow
   in a second paragraph or a list. Say why, never restate the code.
2. Use the standard word: focus, focus ring, hover, pressed, disabled, Tab stop, roving focus, trigger,
   popover, dialog, menu, tooltip, placeholder, caret, selection, viewport, scroll offset, anchor.
3. Lines are at most 120 columns. One statement per line. An `if`/`else` with more than one short
   expression per branch is written on several lines. A record with more than three fields that does not
   fit is written one field per line.
4. A name says what the value is: no one-letter names except `v` (the view), `t` (the theme), `c` (the
   commands), `i`/`j`/`n` (index, count) and a method's receiver.
5. A compound condition or a nested expression used once gets a named `let` when the name adds meaning.
6. A file starts with a `//` heading: what it holds, and in what order to read it.
7. A call that cannot be read without the signature gets an options record with defaults, passed as
   labels (`button(mut v, "go", .Some(msg), t, label: "Add", kind: .Primary)`), when the record is not
   generic (labels do not infer a generic record's fields).
8. A public name changes only when the present one misleads or is not the word people use. Each change
   goes in the table in CHANGELOG.md.
9. Behaviour, looks, performance and keys do not change. After each file `tools/tokdiff` (comments and
   whitespace stripped) shows that only the intended tokens moved.

## Progress

- [x] edit
- [x] flow
- [ ] rx
- [ ] route
- [ ] native
- [ ] prim
- [ ] kit (then copy into examples/*/kit)
- [ ] update, probe, snap, marrow
