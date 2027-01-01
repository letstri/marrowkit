---
title: Async
code: async
line: For loading something, and for running a slow program or a long computation, while the window goes on.
section: Libraries
order: 25
---

An app has to load things: a page from a server, what a slow program prints. While it waits for them in the ordinary way, its window is frozen. `async` asks on a thread beside your program, keeps every answer, and asks for each thing once. It works in any Blood program: an app, a command line, a server.

{{add async}}

## The first question

The weather in Kyiv, asked of a weather service and printed. The program has no window. Put this in `main.blood`, in place of what is there:

```blood file=examples/first/async.blood name=main.blood
```

```sh typed=once
blood run
```

It prints what the service said that day:

```text typed=tree
Kyiv: +6°C
```

## What the lines mean

New to Blood? [Reading Blood](/start/blood) has every sign on one page.

- `namespace weather` is the app's name, the one `blood new` was given. In an app of your own, keep the line you have.
- `work` is a function of yours: it gets a question and returns its answer. It runs on a thread of its own, so it may take as long as it likes.
- `async.Job<str, str>` is one question to answer. The two types are the question's and the answer's: here both are a text, `str`. `job.key` is the question, a city's name.
- `job.command` runs a program, here `curl`, and returns what it printed.
- `Result<str, async.Failed>` is what `work` returns: a text, or why there is none. `job.command` returns just that.
- `needs { std.sys.Process }` says that the function starts programs. A Blood function touches the computer only where it says so.
- `provide { std.sys.Host, std.sys.Threads.Live }` is where `main` gives the program the computer, and threads.
- `async.Cache<str, str> {}` makes an empty cache: every answer, by its question. `async.Pool<str, str> {}` makes the threads that ask.
- `data.want("Kyiv", 0)` says that this answer is wanted. Nothing is asked yet. `0` is the time now: a program that asks once needs no clock.
- `pool.wait(mut data, 0) { move job => job.run(work) }` asks for all that is wanted and returns when all is answered. `mut data` lets it put the answers in. The braces are a function handed to `wait`: it gets each `job` and runs your `work` on it.
- `pool.close()` ends the threads. Blood refuses a program that could end with its pool open, so print after it.
- `data.get("Kyiv")` is the answer, or nothing. `??` takes what stands after it when there is nothing: `data.state("Kyiv").error`, why it failed.
- `fails { std.sys.IoError }` says that printing can fail, and `?` passes such a failure on.

## Show it while it loads

A view never waits. It reads what is there now, and that is one of three things: an answer, nothing yet, or a failure.

```blood file=examples/first/async_more.blood region=show
```

`if data.get(city) is .Some(degrees)` is true when there is an answer, and names it `degrees`. The cache only lends its answers, so `to_owned()` and `clone()` make a copy to return. `data.state(city)` is what else is known of a question: `pending` while nothing has come, `error` once it failed.

Ask for three cities at once, one of them no city, and print before the answers come and after. These lines take the place of those between the pool and the end of `main`:

```blood file=examples/first/async_more.blood region=several
```

```text typed=tree
Kyiv: Loading
Kyiv: +6°C
Lviv: +5°C
Qqqqzzzz: curl: (22) The requested URL returned error: 500
```

The three were asked at the same time, each on a thread of its own.

## In a window

A window draws again and again, and each drawing is a turn of its loop. The cache lives in your state. Say what is on the screen in every turn: it is asked once, however often you say it.

```blood file=examples/first/async_more.blood region=turn
```

Then let the pool work, in place of `pool.wait`. `turn` starts what is wanted, brings what was answered, and returns at once:

```blood file=examples/path/5-files/main.blood line="turn.redraw = pool.turn" to="turn.wake_at"
```

`a.data` is the cache in the app's state, and `a.data.done` is what was answered in this turn: here the app sends itself a message for each. The last two lines tell the loop when to turn again: when a thread has answered, and when an answer gets old.

The pool is made before the loop and closed after it. [Save files and work in the background](/start/files) builds all of this step by step, in the app of the path.

## Ask again

The last answer shows while a newer one comes.

```blood file=examples/first/async_more.blood region=again
```

The braces after `stale` and `forget` are a function that says which questions are meant. `_ => true` means all of them.

A failure that may pass, `Failed { why, again: true }`, is tried three times before it shows.

## More than one kind of question

An app that asks for several things names them in an enum, and what comes back in another. A question holds all that its answer depends on:

```blood file=examples/small/asks.blood region=questions
```

The one function answers each. `match` leaves none out:

```blood file=examples/small/asks.blood region=work
```

```blood file=examples/small/asks.blood region=degrees
```

One cache then holds them all, as `async.Cache<Want, Got>`, and what is on the screen names the kind:

```blood file=examples/small/asks.blood region=rules
```

A view reads its own kind of answer:

```blood file=examples/small/asks.blood region=read
```

`stale` and `forget` reach any kind: `data.stale { q => q is .Weather(_) }` makes all the weather old.

Blood does not check that `Weather` is answered with `Degrees`: a test does. Where that matters more, give each kind its own cache and pool, as in the first question.

## Let a component draw the waiting

[`suspense`](/components/suspense) draws a placeholder while nothing has come, and a failure with a Retry button. It takes the `state` of a question, and the message its Retry sends:

```blood file=examples/everything/loads.blood region=price
```

## A save that shows at once

Put the new value in, and ask for the save. Refused, put the old one back:

```blood file=examples/small/asks.blood region=save
```

Two presses make one save: `ask` does nothing while the same question is out.

## More pages

A page is a question. One more is one more `want`:

```blood file=examples/small/asks.blood region=pages
```

## Test it

Give the pool another function. No network, and no waiting:

```blood file=examples/small/asks.blood region=test
```

## Going further

### Ask a server with Blood's own http

`async` opens no network itself: your function does. The first question ran `curl`. Blood's own `http` does it with no other program. This is a whole program, with no window:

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

### A program as it prints

`job.lines` shows what came so far, as `Log` does in `work` above. `data.forget` stops the program, and so does closing the app.

An ask has a minute. For a longer one say so: `data.ask(q, now, limit_s: 600)`.

### A command that asks for many

The same with the enums, and the clock read for `now`. `wait` returns when all is answered:

```blood file=examples/small/asks.blood region=command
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
