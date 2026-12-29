---
title: native
code: native
line: Where a built app finds its fonts and pictures, and where it may write.
section: Every package
order: 47
---

You need it when your app brings a file along or keeps one: [Make it an application](/start/app).

{{add native}}

## A small example

```blood file=native/README.md fence="namespace myapp"
```

## Main parts

| Name | What it is for |
|---|---|
| [`resources`](/packages/native/all#resources) | the folder of the files you packed; empty when the app runs from its source |
| [`support`](/packages/native/all#support) | the folder for what the app keeps; it is not made for you |
| [`bundled`](/packages/native/all#bundled) | whether this is the built app |

## Limits

{{include native/README.md#Limits}}

{{every native}}
