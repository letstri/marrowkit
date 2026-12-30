# MarrowKit Chrome

What the kit's `run` knows of the system round its window: whether it is light or dark, live, and the bar a Mac has over the page. An app calls nothing of it.

Works in: a program with a `ui` window, on a Mac, on Linux and on Windows.

```blood
let w = Watch {}
provide { Shell } { let _ = w.follow() }
assert w.fd() >= -1
```

It is apart from [native](../native) so that a window that follows the system wants no files, no clock and no network.

Part of [MarrowKit](https://marrowkit.com): everything around your Blood app, from the first line to the first release.
