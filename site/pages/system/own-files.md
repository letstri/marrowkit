---
title: The app's own files
code: native
line: Where a built app finds its pictures, sounds and fonts, and where it may write.
section: Native
order: 58
---

You need this when your app brings a file along or keeps one: [Make it an application](/start/app). It is a part of `native`, as all of [Native](/system) is.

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

{{include docs/NATIVE.md#Its own files}}

