# update

A Blood app that updates itself: it asks an address for news, fetches a release while it runs, proves that the same maker
signed it for this very app, and takes its place at the next restart. One that does not start well is swapped back. It is
built on what the system brings (`curl`, `codesign`, `ditto`; on Linux `curl` and `openssl`) and on `std`, and draws nothing: it gives a state and a few words, so an app of any look, MarrowKit's or its own, shows them its own way.

## Two places

First thing in `main`, since the work is done by this same program started again beside the app; and in the window's loop.

```blood
namespace myapp

// An app that keeps itself up to date. A window's loop would take the place of the for.
pub fn main() -> u8 {
    provide { std.sys.Host } {
        if update.asked() { return update.run() }
        let updates = update.Updates.open(update.Settings {}, std.sys.Clock.now().to_i64())
        let shown = ""
        for _ in 0..3u64 {
            let now = std.sys.Clock.now().to_i64()
            // True when there is something else to say; "" is nothing to say, which is most of the time.
            if updates.tick(now) { shown = updates.state.words() }
            std.time.sleep(std.time.millis(updates.wait_ms(now, 10)))
        }
        updates.close()
        if shown.is_empty() { 0 } else { 1 }
    }
}
```

- `state` is what there is to know, and `words()` says it in a sentence. By itself it only ever becomes `Ready` (a restart is all
  that is left) or `Back` (the last one did not start well). Everything else answers a person who asked.
- `check(now)` is a person asking, from a menu. Then it says all: looking, how much is here, that this is the newest, or why not.
- `restart()` is true when the app is to quit now, as it does when a person quits it. `dismiss()` puts away what was read.
- `wait_ms(now, most)` is how long the loop may sleep. `close()` as the app quits: a download is gone on with next time.
- **`Updates.open` comes before anything that may fail**, right after `asked()`: a new build is only watched to the end from there
  on when the power went during its first start.
- When a build falls and the one before it was changed meanwhile, or the app itself was, nothing is started, and since no app is left
  to say so a window of the system's own does.
- A new build is well once its loop has run for five seconds, or when it quits in good order; `well()` says so sooner.

## What it needs of the app

`ship.blood` of [marrow](../marrow) names the address: `base_url`, a folder over https that ends in `/`, and `channel`. Both go
into the bundle under its signature. `marrow release --identity …` writes the feed and its signature beside the files; all of
them are served from that folder. Nothing is assumed of the folder's path, nor of the host, which may redirect.

- **It looks** twenty seconds after the start and every six hours (`Settings.first`, `every`).
- **A share.** A feed's `rollout` is how many installs in a hundred take it by themselves. Each keeps a number of its own, never
  sent. A person who asks does not wait for it, except at 0, which holds a release back from everyone.
- **Another channel**: `Settings.channel`.
- **Older only when signed for**: `marrow rollback <build> --to <the earlier feed> --from <the one served now>` signs a feed that takes builds back.

What an attacker can do to it, and what not, is in [docs/SHIPPING.md](../docs/SHIPPING.md), section 6, which says what of it
`proof/update.ts` holds.

## On Linux

The same two places in the app, and the same words. What changes hands is the AppImage, one file for one file. Its maker is known by the key in
`ship.blood` in place of a Developer ID: the AppImage ends with a seal, the feed has its `.sig`, and the system's OpenSSL and Blood's own
Ed25519 both have to agree to each. A copy installed as a .deb says that the system updates it, and asks nothing.

## Limits

- An app that is run from source, signed ad hoc, opened from a disk image or another disk than the home folder's, or in a folder
  the person may not change does not update itself, and says which when asked.
- The whole application is fetched each time. There are no differences between versions.
- `curl` is started without the proxy set in System Settings.
- It was proved with a certificate made for the test. With a real Developer ID macOS may ask the person once whether the app may
  change applications; that was not seen here.