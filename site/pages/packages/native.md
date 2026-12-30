---
title: The app's own files
code: native
line: Where a built app finds its pictures, sounds and fonts, and where it may write.
section: For your app
order: 43
---

In code this package is `native`. You need it when your app brings a file along or keeps one: [Make it an application](/start/app).

{{add native}}

The same package has menus, notifications, passwords and files: [The Mac or Linux around your app](/system).

## A small example

Where a sound of yours is, both when you run the app from its source and when it is built:

```blood file=examples/small/files.blood region=file
```

## Main parts

| Name | What it is for |
|---|---|
| [`resources`](/packages/native/all#resources) | the folder of the files you packed; empty when the app runs from its source |
| [`support`](/packages/native/all#support) | the folder for what the app keeps; it is not made for you |
| [`bundled`](/packages/native/all#bundled) | whether this is the built app |

## Limits

{{include native/README.md#Its own files}}

{{every native}}
