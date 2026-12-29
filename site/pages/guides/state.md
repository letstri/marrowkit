---
title: Values that follow others
line: A sum or a filtered list, worked out again only when what it depends on changes.
section: Advanced
order: 22
---

Most apps do not need this: Notes sorts its list at every drawing, and nobody can tell. Take it when working something out each time makes the app slow.

`rx` does it, and needs no window. A new program to try it in:

```sh typed=step
blood new hello
cd hello
blood pkg add https://github.com/wannabespace/marrowkit.git --path=rx --branch=main
```

In `main.blood`:

```blood typed=step name=main.blood
namespace hello

pub fn main() {
    let r = rx.Reactor.new()
    let price = r.signal(300u64)
    let total = r.memo(0u64)
    let _ = price.set(mut r, 450)
    let sum = total.get(mut r) { mut r => price.get(mut r) * 2 }.get(mut r)
    provide { std.sys.Host } { std.sys.Stdio.eprintln("$sum") }
}
```

```sh typed=step
blood run
```

It prints `900`. A signal is a value you set. A memo is worked out from signals, and asked again it gives what it has until one of them changes.

[`rx` in full](/packages/rx)
