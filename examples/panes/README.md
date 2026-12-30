# Panes

Notes in tabs and splits.

```sh
blood run panes.main
```

Drag a row or a tab to the edge of a pane to split it, to its middle to join it, and the line between two panes to size them. The layout is
there again the next time, from `.panes/layout`.

In the code, look at `app.blood`: `prim.drags` after a row, `dock` where the panes go, `dock_over` last, and the answer in `update`.
