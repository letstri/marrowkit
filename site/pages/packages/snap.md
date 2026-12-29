---
title: snap
code: snap
line: Draws a screen to a file: a web page that looks as the window does, for documents and for tests.
section: Every package
order: 46
---

An app does not need it to work. Every picture on this site was made with it.

{{add snap}}

## A small example

A site of two pages. In your app write `snap.` before `still`, `page`, `site` and the rest:

```blood file=snap/README.md fence="@derive(Eq, Show, Copy)"
```

## Main parts

| Name | What it is for |
|---|---|
| [`still`](/packages/snap/all#still) | draws your view with no window |
| [`page`](/packages/snap/all#page) | makes a whole web page of it |
| [`fragment`](/packages/snap/all#fragment) | a piece for a page of your own |
| [`page_pair`](/packages/snap/all#page-pair) | light and dark in one page |
| [`site`](/packages/snap/all#site) | a page for each address of the app |
| [`audit`](/packages/snap/all#audit) | what the page cannot show as the window does |
| [`Options`](/packages/snap/all#options) | the fonts, the theme, the pictures |

## Limits

{{include snap/README.md#Limits}}

{{every snap}}
