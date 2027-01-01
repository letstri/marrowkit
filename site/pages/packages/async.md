---
title: Async
code: async
line: For loading something, and for running a slow program or a long computation, while the window goes on.
section: Libraries
order: 25
---

Say what is on screen: it is asked once, on a thread beside the window, and the last answer shows while a newer one comes. It works in any Blood program: an app, a command line, a server.

{{add async}}

## The first question

The weather in a city. The question is the city's name, the answer is what came back. One function asks, on a thread of its own:

```blood file=examples/small/first_ask.blood region=work
```

`job.command` runs a program and returns what it printed. What goes wrong is returned too, and shows in place of the answer.

A view only reads. It never waits:

```blood file=examples/small/first_ask.blood region=show
```

What stands between the two is an `async.Cache<str, str>`: a question, and its answer. Any two types will do, such as `async.Cache<u64, Page>`. [In the loop](#in-the-loop) has where it lives, and how it is asked.

## Ask a server

`async` opens no network itself: your function does, with Blood's own `http`. This is a whole program, with no window:

```blood file=examples/server/server.blood region=server
```

`fetch` is the part to change. `again: bad.is_retryable()` has a busy server asked again and a wrong address not. An app uses the same `repo`, by `pool.turn` in place of `pool.wait`.

`package.blood` names `http` and what it stands on. In `deps`:

```blood file=examples/server/package.blood line='Dep { name: "http"' to='Dep { name: "tls"'
```

And in `grants`, or in those of `workspace.blood` where there is one:

```blood file=workspace.blood line='Grant { via: ["http", "schedule"]' to='Grant { via: ["http", "tls.io"]'
```

Then `blood pkg lock`. Blood says of its encryption, `tls`, that it is early, that nobody has audited it, and that it is not for production: hence the name `Unaudited`. Until that changes, an app with something to protect runs `curl` by `job.command`, which uses the system's own.

A test answers for the server:

```blood file=examples/server/server.blood region=server_test
```

## More than one question

An app that asks for several things names them in an enum, and what comes back in another:

```blood file=examples/small/asks.blood region=questions
```

The function answers each. `match` leaves none out:

```blood file=examples/small/asks.blood region=work
```

```blood file=examples/small/asks.blood region=degrees
```

One cache then holds them all, and `stale` and `forget` reach any of them. Blood does not check that `Weather` is answered with `Degrees`: a test does. Where that matters more, give each its own cache and pool, as in the first question.

## In the loop

The answers live in your state, `data: async.Cache<Want, Got> = async.Cache {}`. Say what is on the screen, every turn:

```blood file=examples/small/asks.blood region=rules
```

Then let the pool work. `done` is what was answered in this turn:

```blood file=examples/path/5-files/main.blood line="turn.redraw = pool.turn" to="turn.wake_at"
```

The pool is made before the loop, `let pool = async.Pool<Want, Got> {}`, and closed after it. `main` provides `std.sys.Threads.Live`.

## Show it

The same view, with an enum:

```blood file=examples/small/asks.blood region=read
```

Or let [`suspense`](/components/suspense) draw the waiting, and a failure with Retry:

```blood file=examples/everything/loads.blood region=price
```

## Ask again

| You want | Write |
|---|---|
| ten minutes, then again while it is on screen | `data.want(q, now, fresh_s: 600)` |
| a Refresh or a Retry button | `data.ask(q, now)` |
| all the weather is old now | `data.stale { q => q is .Weather(_) }` |
| the person signed out | `data.forget { _ => true }` |

The last answer shows meanwhile. A failure that may pass, `Failed { why, again: true }`, is tried three times before it shows.

## A program as it prints

`job.lines` shows what came so far, as `Log` does above. `data.forget` stops the program, and so does closing the app.

An ask has a minute. For a longer one say so: `data.ask(q, now, limit_s: 600)`.

## A save that shows at once

Put the new value in, and ask for the save. Refused, put the old one back:

```blood file=examples/small/asks.blood region=save
```

Two presses make one save: `ask` does nothing while the same question is out.

## More pages

A page is a question. One more is one more `want`:

```blood file=examples/small/asks.blood region=pages
```

## With no window

`wait` returns when all is answered:

```blood file=examples/small/asks.blood region=command
```

## Test it

Give the pool another function. No network, and no waiting:

```blood file=examples/small/asks.blood region=test
```

## Main parts

| Name | What it is for |
|---|---|
| [`Cache`](/packages/async/all#cache) | every answer, in your state: `want`, `ask`, `get`, `state`, `set`, `stale`, `forget` |
| [`Pool`](/packages/async/all#pool) | the threads: `turn` in a loop, `wait` with none, `close` |
| [`Job`](/packages/async/all#job) | what your function gets: `command`, `lines`, `stopped` |
| [`Rules`](/packages/async/all#rules) | how long an answer is fresh, kept and waited for |
| [`State`](/packages/async/all#state) | loading, asked again, or why it failed |

## Limits

- Your function sees its question and nothing else: put all it needs in the question.
- It cannot call C, so nothing of `native`: ask that before, and put it in the question.
- A long computation asks `job.stopped()` now and then, or it holds the app open as it closes.
- Nothing is written to disk. To begin with the last answers, keep them in a file and `set` them with their time.

{{every async}}
