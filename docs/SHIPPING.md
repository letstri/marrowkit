# Shipping an app: signing, updates, and what they protect

What to know before other people install your app. The commands are in [marrow](../marrow/README.md), GitHub's workflow and
secrets in [GITHUB.md](GITHUB.md). What is said here is of macOS on Apple silicon; [Linux](#linux) and [Windows](#windows) are at the end. Such an app can also be
made on Linux, from its program to the notarized disk image, when it has no C or Objective-C of its own: [MAC-ON-LINUX.md](MAC-ON-LINUX.md).

## Signed or not

| | `./marrow build`, no certificate there | with a Developer ID and something to ask Apple with |
|---|---|---|
| Signed | for this Mac alone ("ad hoc") | by your Developer ID, and checked by Apple ("notarized") |
| On the Mac that built it | opens | opens |
| On another Mac | refused, until its owner allows it in System Settings, Privacy & Security, Open Anyway | opens |
| Updates itself | no | yes |
| Needs | nothing | the [Apple Developer Program](https://developer.apple.com/programs/enroll); `./marrow doctor` says what of it is there |

Helpers are signed first, then the bundle, then the disk image. A check that fails stops the release. Which certificate is taken, from the keychain or from
variables: [Sign it and give it to people](https://marrowkit.com/guides/release#where-a-signature-comes-from).

## How an update reaches people

```text
marrow build ──> app.zip, feed.json, feed.json.sig ──> your host
                                                             │
                          the installed app asks: 20 s after it starts, then every 6 h
                                                             │
     signature of the feed ─> size and hash of the zip ─> maker, id, version of the bundle ─> swap at the quit or restart
```

- **The host is trusted with nothing.** The feed, the file that says which version is the newest, is signed by the Developer ID that signs the app; there is no second key.
- **A few first.** `--rollout steps` signs the feed for 5, 25 and 50 in a hundred beside the whole. You go from one to the
  next by serving another file. A person who asks gets it at any share but 0.
- **Taking a release back.** Serve the earlier feed again: nobody new gets the bad one, and nobody is moved down. To move
  people down, `marrow rollback`: [at GitHub](GITHUB.md#from-your-own-machine) by itself; on a server of yours with `--to <the earlier feed>`, and it names the files to serve. The earlier release must still be there.
- **A build that does not start well** (its loop ends before five seconds) is swapped back by itself and not tried again.

### What the host has to do

- Serve the feed and its `.sig` together. A cache that has one old and one new stops every update.
- Serve the exact bytes: nothing minified, re-encoded or compressed.
- Give each app a folder of its own: a feed's name holds the channel and not the app.
- Keep the files of a release that people may be moved back to.

## Changing where updates come from

The address is inside the installed app, under its signature, so the old address has to go on answering:

1. Change `"updates"` in `marrow.json`, and put the first release with the new address at the old one too, feed, signature and files, and leave it there. Or have the
   old address redirect.
2. Sign with the same team. An installed app takes nothing from another: after a change of team people download it by hand.
3. Keep `id` and the channel, and let the build number go on rising.

## Giving the app another name

Change `name` in `marrow.json` and keep `id`: installed copies take the release as any other.

- The app stays where it is, under the file name it has: `Notes.app` goes on as `Notes.app`, and Finder shows that. The menu bar and the About window say the new name. On Windows
  the folder, the Start menu and the list of apps keep the old name too.
- Who downloads it has the new file name. A Mac application or an AppImage put in by hand beside an old copy is a second one of the same app, so the old one has to be thrown away.
  On Windows the installer finds the old copy by `id` and takes its place: the folder stays, the Start menu and the list of apps have the new name.
- What the app keeps is found by `id`, so it stays.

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
- A new build that dies between the first line of its `main` and `Updates.open`, and that was installed as the app quit or lost its watcher to a power cut, is not swapped back: the person
  downloads the app again. Open `Updates` first thing in `main`.
- A copy opened twice runs the old build in its second window until that is closed.
- A build that starts well and breaks later is yours to take back.

## Built here, signed elsewhere

`./marrow pack` builds as `./marrow build --app` does and leaves in `dist/packed/<target>` what somebody else signs: `plan.json`, and for a Mac
`app.tar`, the bundle unsigned, with `background.png` when the disk image has a picture; for Linux the AppImage and the .deb; for Windows `app.tar`, the app's folder, with
`icon.ico` when it has an icon. Hooks at `after-sign` and
`after-package` are not run, and the pack says so. The symbols of a crash report stay with you, in `dist`.

`marrow-seal` ([seal/README.md](../seal/README.md)) signs it on Linux, a step at a time, with nothing of the project there: no `marrow.json`, no hook, no
program of the bundle, no Blood. The files it makes are named `{name}-{version}-{arch}.{ext}`, whatever `artifact` in `marrow.json` says.
[MarrowKit Release](https://release.marrowkit.com) does that for you, and `marrow ci` writes its workflow.

## Linux

`"systems": ["mac", "linux"]` in `marrow.json` makes an app Linux's too; `["linux"]` its alone. Left out, an app is a Mac's.
Each system's release is made on itself, but that Linux can make the Mac's too (`--for macos`, [MAC-ON-LINUX.md](MAC-ON-LINUX.md)): `./marrow build` on Linux, for the processor it runs on. Nothing of GitHub's or of a cloud's
is needed.

```sh
./marrow doctor --fix      # what a window is built with, on Debian and Ubuntu, 22.04 or newer
./marrow release --draft   # dist/Notes-0.1.0-x64.AppImage, .deb, SHA256SUMS-linux-x64.txt, the feed and its .sig; without --draft it is given too
```

For an app that does not update itself, with no `updates` in `marrow.json`, it is `./marrow build`, and there is no key.

**Two files.** An **AppImage**: one file that runs where it is put, on any distribution, with no right to install anything, and the one kind
that can take its own next version. A **.deb**: for Debian, Ubuntu and what is made of them the way a system knows, with
the menu, the icon and the documents, and removed by the system. It runs no script as it is installed, and never updates
itself: the system does that, with a newer .deb. Both hold the same tree, `usr/lib/<program>` with the program, its helpers, `resources/`
and `start`. No Flatpak, Snap or rpm: each is a store or a format of its own, and the AppImage opens on those systems.

**Where it opens.** glibc 2.34 or newer, by the feed's `min_os`, which is read from the programs themselves: Ubuntu 22.04, Debian 12,
Fedora 35, RHEL 9 and after. That is what the drawing library Blood uses asks for; an older system to build on would not lower it, and
a newer one raises it, so the workflow builds in a container of Ubuntu 22.04 whatever machine is under it. It draws with Vulkan: with a
graphics card's driver, or on the processor by Mesa's, 23 or later. Debian 12 without a graphics card has an older one, and a newer
in its backports.

**What `start` is for.** It runs before the program and says what the program cannot. No Vulkan driver, or one that would leave the window empty: a
dialog (zenity, kdialog or xmessage, whichever is there) and the terminal name the package to install. No display: one sentence. A Wayland desktop
that draws no title bars: the app opens as an X11 window, which has one.

**Who is trusted.** Linux has no notary, and nobody vouches for makers. So an app knows its maker by one Ed25519 key. The first `marrow release` or `marrow ci` makes it from the system's
randomness, keeps the private half in `~/.config/marrow/<id>.pem`, readable by its owner alone, and writes the public half in `marrow.json`, as `key` in `updates`, from
where it goes into every copy. Three things are signed, each in words that say what it is, so that one never passes for another:

- the **AppImage**, by a seal in its last 512 bytes: the app's id, version, build and the SHA-256 of all before it;
- the **feed**, by `<feed>.sig`: the app's id and the feed's SHA-256. Its last line is the signature; the one before names the feed, for a host to
  pair the two by, and no app believes it;
- the feeds for each share, and the one of a rollback, in the same way.

The .deb is held by its checksum in the signed feed. An installed app proves its own file, the feed, the download, and that file again where it stands,
as on a Mac, and the old one before it goes back. Two have to agree each time: the system's OpenSSL and Blood's own Ed25519, which nobody has audited.
Without the key a release is made and says **NOT SIGNED**, has no `.sig`, and no app takes it. An app that says where its updates come from is not released at all before it has a key.

What is weaker than on a Mac, and cannot be otherwise: nobody can revoke a key, as Apple can a certificate, and nobody has looked at the app. A key that leaks gives
whoever has it and the host every install; one that is lost ends updates for every copy there is. So it is kept twice, and not where the app is built:

**Building and signing are two steps.** `./marrow build --key -` builds and signs nothing. `./marrow seal` takes `dist`, on that machine or another, holds
each file to the feed made for it, and signs. It reads `marrow.json` and compiles nothing of the app. The workflow does it so: the job that builds has no key, and the job that has the key builds nothing.

**The workflow.** `linux` builds for x86_64 and arm64 beside each other, on GitHub's machines of each; `linux-signed` signs what each made. One that fails takes nothing
from the other, nor from the Mac's. A Linux app alone has no Mac job. The key is the secret `MARROW_LINUX_KEY` of the environment `release`.

**Proved** by `sh proof/linux.sh`, which needs Docker and is apart from `check.sh`, on arm64: a stand-in app released, sealed, installed, updated from a host on
127.0.0.1, taken back, and each forgery refused; then the tasks example's .deb and AppImage opened under a virtual display in clean Debian 12, Ubuntu 22.04 and 24.04, the AppImage in Fedora 43 too, each
window looked at. RHEL 9 follows from its glibc and was not opened. On GitHub's own
machines an app with no window was built for both processors, signed and released, and its arm64 copy updated itself from that release. **Not proved**: a real graphics card or desktop,
and a window on x86_64. There, in an emulator, the stand-in went through all of the above, and the example was built and packaged; its software drawing ends before the first frame. It was never opened on a machine of that kind.

**Known limits**

- An AppImage mounts itself, which needs `fusermount`: desktops have it, bare containers do not.
- A window takes its name for the desktop from its title as it opens. An app whose first title is not its `name` stands in the dock without its icon.
- A URL or a document the system opens the app with is handed over as an argument; Blood's `ui` gives no event for it.
- The AppImage makes no entry in the menu by itself; the .deb does.

## The kit's archive

`marrow new` and `marrow add` copy from one file: the components, the templates and a list of what each needs. `node release/archive.ts` makes it from this
tree, `dist/kit/<its SHA-256>.tar`, the same bytes each time, and writes that sum into `marrow/kit_sum.blood`. marrow takes no other bytes, so whoever serves the
file is trusted with nothing, and an app gets the components of the very commit its `package.lock` names.

Before a commit of MarrowKit is one that apps are begun with, its archive is served as `https://dl.marrowkit.com/kit/<sum>.tar`, for good: apps that pin the
commit ask for it as long as they live. Until then `marrow add` there says that the components cannot be fetched. `MARROW_KIT` names another place, a folder as
`file:///…/dist/kit` too, to try one that is not served.

## Windows

Early: it was tried on one kind of machine, and by no person yet. `"systems": ["windows"]` in `marrow.json`, beside the others or alone. A release is made on Windows, for x86-64,
in a Developer PowerShell for Visual Studio, with Blood, LLVM and Git for Windows; `doctor` says what is missing.

```sh
./marrow release --draft   # dist/Notes-0.1.0-x64.exe, .zip, SHA256SUMS-windows-x64.txt, the feed and its .sig
```

The key is the one Linux has, made by the first release. 
The **.exe** installs for the person alone, asks nothing and needs no administrator; it puts the app in the Start menu and in the list of installed apps, where it is removed.
It goes where the app already is, else to `%LOCALAPPDATA%\Programs`. `/S` asks and shows nothing, and `/D=C:\a folder`, last and with no quotes, chooses another folder: the copy before is then taken away.
It ends with 2 when the app is open, and with 4 when that folder has something else in it where the app would go; either way nothing is changed.
The **.zip** is the app's folder, and what updates are made of. They are for Windows 10 version 22H2 or newer.

**Without a certificate** everything above is made and updated the same, for the app's own key says who may replace it. But Windows knows makers only by bought
certificates, so whoever downloads the installer is told by SmartScreen that Windows protected their PC; **More info**, then **Run anyway**, opens it. Where Smart App Control is on,
it may be refused with no such way. `build` says so in a line.

**With one**: `MARROW_WINDOWS_SIGNER` names a program or a script that is given one file, signs it and ends with 0, and `marrow.json` says
`"windows": { "certificate": true }`. marrow has the app, its helpers, the installer and the uninstaller signed, and looks that each has a signature. A certificate can be
added at any time: installed copies update to the signed ones. It cannot be lost by accident: with the word in `marrow.json` and no signer, or a signer whose certificate has ended,
no release is made. To go back to none, take the word out.

**Proved** by `.github/workflows/windows.yml` on GitHub's Windows Server 2025: every test of the packages, the kit and the examples; windows opened, pressed, typed in and scaled from 100 to 175 %;
what a screen reader is told; the title bar, the tray, menus, notifications, file panels, shortcuts and sign-in; an app installed, updated, taken back, given another name and removed, each forgery refused, and
the updates from no certificate to one, from one to one and back to none, with a certificate made for the test; an app packed there, signed on Linux, and then installed and updated on Windows;
the steps of the workflow `marrow ci` writes; and `install.ps1`, against a host made for the test. **Not proved**: a person's own Windows 10 or 11, a real certificate, SmartScreen's warning itself, a
graphics card, two displays, 200 %, an input method, Windows on ARM.

**Without a Windows machine of yours**: `marrow ci` writes its job into the GitHub workflow, with `.github/install-windows.ps1`, which finds what a window is built with. A signed run takes the one
secret Linux does, `MARROW_LINUX_KEY`. For a certificate there, give the job `windows-signed` `MARROW_WINDOWS_SIGNER` and what it reads: `marrow ci` keeps your change.

**The command**: `irm https://marrowkit.com/install.ps1 | iex` puts `marrow` in `%LOCALAPPDATA%\marrow\bin`, with no administrator. In an app begun on another system `sh marrow build`, in Git Bash,
is what `marrow build` is. `./marrow pack` leaves an app [for another to sign](#built-here-signed-elsewhere); one whose releases have a certificate's signature is not packed yet. [What of the system is missing](NATIVE.md#limits).
