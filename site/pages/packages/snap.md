---
title: Picture of a window
code: snap
line: Draws a screen to a file: a web page that looks as the window does, for documents and for tests.
section: For tests and pictures
order: 48
---

In code this package is `snap`. An app does not need it to work. Every picture on this site was made with it.

{{add snap}}

## A small example

Draw the app with no window, and make a web page of it:

```blood file=examples/small/small_tests.blood region=picture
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
