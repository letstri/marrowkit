# Shipping an app: signing, updates, and what they protect

What to know before other people install your app. The commands are in [marrow](../marrow/README.md), GitHub's workflow and
secrets in [GITHUB.md](GITHUB.md). macOS on Apple silicon only.

## Signed or not

| | `./marrow release` | `./marrow release --profile <name>` |
|---|---|---|
| Signed | ad hoc | by your Developer ID, notarized by Apple, stapled |
| On the Mac that built it | opens | opens |
| On another Mac | refused, until its owner allows it in System Settings, Privacy & Security, Open Anyway | opens |
| Updates itself | no | yes |
| Needs | nothing | the [Apple Developer Program](https://developer.apple.com/programs/enroll), and once `xcrun notarytool store-credentials <name>` |

Helpers are signed first, then the bundle, then the disk image. A check that fails stops the release.

## How an update reaches people

```text
marrow release ──> app.zip, feed.json, feed.json.sig ──> your host (base_url)
                                                             │
                          the installed app asks: 20 s after it starts, then every 6 h
                                                             │
     signature of the feed ─> size and hash of the zip ─> maker, id, version of the bundle ─> swap at the restart
```

- **The host is trusted with nothing.** The feed is signed by the Developer ID that signs the app; there is no second key.
- **A few first.** `--rollout steps` signs the feed for 5, 25 and 50 in a hundred beside the whole. You go from one to the
  next by serving another file. A person who asks gets it at any share but 0.
- **Taking a release back.** Serve the earlier feed again: nobody new gets the bad one, and nobody is moved down. To move
  people down, `marrow rollback <build> --to <the earlier feed> --from <the one served now>`; the earlier files must still be there.
- **A build that does not start well** (its loop ends before five seconds) is swapped back by itself and not tried again.

### What the host has to do

- Serve the feed and its `.sig` together. A cache that has one old and one new stops every update.
- Serve the exact bytes: nothing minified, re-encoded or compressed.
- Give each app a folder of its own: a feed's name holds the channel and not the app.
- Keep the files of a release that people may be moved back to.

## Changing where updates come from

`base_url` is inside the installed app, under its signature, so the old address has to go on answering:

1. Put the first release with the new address at the old one too, feed, signature and files, and leave it there. Or have the
   old address redirect.
2. Sign with the same team. An installed app takes nothing from another: after a change of team people download it by hand.
3. Keep `id` and `channel`, and let the build number go on rising.

## What somebody could do to it

| Who | Could | Could not |
|---|---|---|
| Whoever holds the network or the host | keep apps from updating, unnoticed; give everybody a release meant for a few | get anything of theirs unpacked or run; move an app down |
| Another maker, even with a Developer ID | nothing | take the app's place |
| Whoever wrote the archive | nothing without your signature | write outside the app's folder: links and climbing paths are refused |
| A program running as the same person | stop an update or its way back; change a bundle in the instant before it is read again, 33 ms for 2 MB, 0.3 s for 600 MB | have the updater start what its last proof refused |
| Another user of the Mac | nothing | read or change what waits: the folder is the person's alone |
| Whoever has your certificate and your host | everything you can, until Apple revokes it | pass without the notary |

`proof/update.ts` holds these against a host, an archive and a maker made for it, but for the last two rows, which no test covers.

Known gaps:

- Not one of these stops an old feed from being served for ever: news has no time limit.
- A new build that dies before it opens its `Updates`, and whose watcher was lost to a power cut, is not swapped back: the person
  downloads the app again. Open `Updates` first thing in `main`.
- A copy opened twice runs the old build in its second window until that is closed.
- A build that starts well and breaks later is yours to take back.
