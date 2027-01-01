---
title: Keyboard and focus
line: At the end Cmd+N begins a note from anywhere, and you know what already works by itself.
section: Build
order: 5
step: yes
---

## What you have already

You wrote none of this. Try it in the window:

- Tab goes through every control in order, and a ring shows where you are. A press of the mouse shows no ring.
- In the menu the arrows move, a letter goes to a row that starts with it, Enter takes it.
- Escape and a press outside close what is open, and the keyboard goes back to the button that opened it.
- The dialog keeps Tab inside until it is answered.
- A screen reader is told each control's name and what it is.

## A key of your own

A key sends a message, as a button does. This one works anywhere in the window, on every keyboard layout:

```blood file=examples/path/4-keyboard/app.blood line="hotkeys.on("
```

`update` then gives the keyboard to the field, by its key:

```blood file=examples/path/4-keyboard/app.blood line="Msg.Write =>"
```

## Where the keyboard goes back to

After a button is pressed, the keyboard returns to one place. In Notes that is the field:

```blood file=examples/path/4-keyboard/main.blood line="provide { Desktop }"
```

## Say that the key is there

Pointed at, the Add button names the keys. `hotkeys.label` writes one as the person's system does:

```blood file=examples/path/4-keyboard/app.blood line="tooltip(mut v"
```

## Run it

Both files change. Copy each over yours:

{{files 4-keyboard}}

```sh typed=step
blood run
```

Press Cmd+N, type, Enter, and again. Most apps need no more than this; with many keys, or for the person to change them: [`hotkeys`](/packages/hotkeys). If you draw a control yourself, [`prim`](/packages/prim) gives it the same behaviour.
