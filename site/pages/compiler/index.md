---
title: marrow
line: The kit's compiler: it reads Blood and writes what a web developer would have written.
section: Compiler
order: 50
---

`marrow` is a command-line tool written in Blood, {{figure compiler.lines}} lines without its tests. It reads a
core and its screens and writes TypeScript types, a typed binding, WebAssembly and React components.
It also writes the kit's own tokens as CSS. In an app nobody runs it by hand: a Vite plugin does.

It is small because it translates only what is declarative. A screen computes nothing, so there is little to
translate; the rest is refused with its line and its cure.

## Why it has its own reader

{{include docs/COMPILER.md#Why it has its own reader}}

## What it knows by itself, and what MarrowKit gives it

{{include docs/COMPILER.md#What it knows by itself, and what MarrowKit gives it}}

## Hot reload and debugging

{{include docs/COMPILER.md#Hot reload and debugging}}
