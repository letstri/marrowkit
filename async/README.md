# MarrowKit Async

What your app loads, kept in one place. Say what is on screen: it is asked once, beside the window, and shows while a newer answer comes.

```blood
namespace demo

fn work(job: async.Job<str, str>) -> Result<str, async.Failed> needs { std.sys.Process } {
    job.command(["echo", "7° in ${job.key}"])
}

pub fn main() -> u8 {
    provide { std.sys.Host, std.sys.Threads.Live } {
        let (data, pool) = (async.Cache<str, str> {}, async.Pool<str, str> {})
        data.want("Kyiv", 1)
        pool.wait(mut data, 1) { move job => job.run(work) }
        pool.close()
        if data.get("Kyiv") == .Some("7° in Kyiv\n") { 0 } else { 1 }
    }
}
```

It needs nothing else, and no window.

Works in: any Blood program (an app, a command line, a server).

[How to use it](https://marrowkit.com/packages/async)
