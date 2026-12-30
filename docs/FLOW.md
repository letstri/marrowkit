# flow

Small kept files (`Kept`) and stepped motion (`Beats`), for Blood. Depends on nothing but `std`.

## The two

| | Is | Use |
|---|---|---|
| `Kept` | small text files, written only when they change | `read(name)`, `save(name, text)`. A write that fails says nothing |
| `Beats` | motion in steps, for who draws their own | `start(key, from, steps, duration, now)`, and draw again when `revision(now)` changes |

What an app loads from elsewhere, other programs included, is [async](../async)'s.
