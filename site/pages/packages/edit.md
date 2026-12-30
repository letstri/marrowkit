---
title: Text with undo
code: edit
line: A text with its caret, selection and undo, for a program that keeps or changes a draft.
section: For your app
order: 45
---

In code this package is `edit`. For a text field you do not need it: there are components of [one line](/components/text-field) and of [several](/components/textarea). It opens no window, so a server can use it too.

{{add edit}}

## A small example

```blood file=examples/small/draft.blood region=draft
```

## Main parts

| Name | What it is for |
|---|---|
| [`Editor`](/packages/edit/all#editor) | the text, the caret and the history |
| [`Editor.set`](/packages/edit/all#editor-set) | starts over with a text |
| [`Editor.insert`](/packages/edit/all#editor-insert), [`Editor.replace`](/packages/edit/all#editor-replace) | change it |
| [`Editor.selected`](/packages/edit/all#editor-selected), [`Editor.span`](/packages/edit/all#editor-span) | what is selected |
| [`Editor.toggle_wrap`](/packages/edit/all#editor-toggle-wrap) | puts a mark on both sides, or takes it off |
| [`Editor.undo`](/packages/edit/all#editor-undo), [`Editor.redo`](/packages/edit/all#editor-redo) | steps back and forward |

## Limits

Positions are bytes of the text, at the start of a character. Keys, the pointer and drawing are not here: `prim` has them. There is no rich text.

{{every edit}}
