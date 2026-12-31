# updater

A Blood app that updates itself: it asks an address for news, fetches a release while it runs, proves that the same maker
signed it for this very app, and takes its place when the app quits or restarts. One that does not start well is swapped back. It
draws nothing: your app shows its state.

## Two places

First thing in `main`, since the work is done by this same program started again beside the app; and in the window's loop.

```blood
namespace myapp

// An app that keeps itself up to date. A window's loop would take the place of the for.
pub fn main() -> u8 {
    provide { std.sys.Host } {
        if updater.asked() { return updater.run() }
        let updates = updater.Updates.open(updater.Settings {}, std.sys.Clock.now().to_i64())
        let shown = ""
        for _ in 0..3u64 {
            let now = std.sys.Clock.now().to_i64()
            // True when there is something else to say; "" is nothing to say, which is most of the time.
            if updates.tick(now) { shown = updates.state.words() }
            std.time.sleep(std.time.millis(updates.wait_ms(now, 10)))
        }
        updates.close()
        if shown.is_empty() { 0 } else { 1 } // the exit code: 0 is no error
    }
}
```

- **`asked()` comes first in `main`.** Left out, updates do not work: the app that is started for a role ends at once, with 70.
- `state` is what there is to know, and `words()` says it in a sentence. By itself it only ever becomes `Ready` (a restart is all
  that is left) or `Back` (the last one did not start well). Everything else answers a person who asked.
- `check(now)` is a person asking, from a menu. Then it says all: looking, how much is here, that this is the newest, or why not.
- `restart()` is true when the app is to quit now, as it does when a person quits it. `dismiss()` puts away what was read.
- **An app that is quit** starts the next time as the version that was ready. `close()` sees to it, and nothing comes back by itself.
- **An app nobody uses** can restart by itself, on a Mac: [below](#a-restart-nobody-asked-for).
- `wait_ms(now, most)` is how long the loop may sleep, a minute at most, so a loop whose timer stood still through a sleep
  looks again soon after waking. `close()` as the app quits: a download is gone on with next time.
- **A new build is watched from `asked()` on**, by a process of its own: one that ends before it is well is replaced by the one before,
  which opens again. A start with words after the program's name, and on a Mac one in a terminal, may end as it likes.
- When a build falls and the one before it was changed meanwhile, or the app itself was, nothing is started, and since no app is left
  to say so a window of the system's own does.
- A new build is well once its loop has run for five seconds, or when it quits in good order; `well()` says so sooner.

## A restart nobody asked for

One line in the loop, after `tick`. `free` is what only your app knows: no work going on, nothing being sent, no dialog, nothing half
written that a restart would lose. Without this line an open app is never restarted.

```blood fragment
if updates.restart_unused(now, free) { quit = true }
```

It is true, and the app is to quit, when all of this holds:

- a version is ready, and `free`;
- for 30 minutes (`Settings.unused`) the app was not in front, or was and nobody touched the computer; or the screen has been locked for a minute;
- the app has run for those 30 minutes itself, and no second copy of it is open;
- this version was not tried this way before. Each is, once: whatever goes wrong, an app never restarts again and again.

The app comes back behind the one the person is in, if it calls `native.open` before its first window. `ui` brings an app to the front with that
window, so one that has no `native.open` looks for `MARROW_BEHIND` in its environment and holds that back itself. A window that was minimised comes back as your app opens one.

Linux and Windows do not tell every app whether it is used, so there it is never true: a version comes with a press or a quit.

## What it needs of the app

`marrow.json` of [marrow](../marrow) names the address: `release`, the app's id at MarrowKit Release, or `updates`, a folder over https that ends in `/`.
It goes into the bundle under its signature, with the channel of the build. `marrow build --identity …` writes the feed and its signature beside the files; all of
them are served from that folder. Nothing is assumed of the folder's path, nor of the host, which may redirect.

- **It looks** twenty seconds after the start and every six hours (`Settings.first`, `every`). A look nobody asked for that
  gets no answer (no network yet, the host down) says nothing and is tried again after 5, 15 and 30 minutes, then every six
  hours; an answer puts it back to six hours. The six hours are by the wall clock, so they count the time a computer slept
  (`std.sys.Clock.now()` stands still while a Mac sleeps); a look due as it wakes waits twenty seconds for the network, and a
  clock set back never puts a look further off than one wait.
- **A share.** A feed's `rollout` is how many installs in a hundred take it by themselves. Each keeps a number of its own, never
  sent. A person who asks does not wait for it, except at 0, which holds a release back from everyone.
- **Another channel**: `Settings.channel`.
- **Older only when signed for**: `marrow withdraw <build> --to <the earlier feed> --from <the one served now>` signs a feed that takes builds back.

What somebody could do to it, and what not: [Shipping an app](SHIPPING.md#what-somebody-could-do-to-it).

## On Linux

The same two places in the app, and the same words. What changes hands is the AppImage, one file for one file. Its maker is known by the key in
`marrow.json` in place of a Developer ID: the AppImage ends with a seal, the feed has its `.sig`, and the system's OpenSSL and Blood's own
Ed25519 both have to agree to each. A copy installed as a .deb says that the system updates it, and asks nothing.

## On Windows

The same words again, and the app's key is the one of `marrow.json`, as on Linux. What changes hands is the app's folder, whose every file is in a signed list.
The next version is put in place as the app ends; should the machine stop in the middle, the old one is put back at the next sign-in. A copy with no
certificate updates to one that has it, and on from there.

## Limits

- After a quit nobody but the new version itself can watch its first start. So one whose program does not even reach `asked()` is
  not taken at a quit, only by a press, which can put it back.
- A computer that shuts down may stop the swap before it began. Then the version waits for the next quit.

- An app that is run from source, signed ad hoc, opened from a disk image or another disk than the home folder's, or in a folder
  the person may not change does not update itself, and says which when asked.
- The whole application is fetched each time. There are no differences between versions.
- `curl` is started without the proxy set in System Settings.
- The proofs use a certificate made for the test. One app has updated itself with a real Developer ID.
