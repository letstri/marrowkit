# A macOS app made on Linux

`./marrow release --for macos` on Linux makes the same files as on a Mac: the `.app` in a zip and in a disk image, signed,
notarized and stapled, with the feed of updates. This page says how, what that rests on, and, in the first part, whose each
piece is, written so that a lawyer can read it. It is an engineer's reading of the agreement and no legal advice.

## What is ours, and what is not

**The question.** Apple's Xcode and Apple SDKs Agreement (EA2002) grants the use of "Apple Software", which it defines as the Xcode
Developer Tools and the Apple SDKs, with "header files, APIs, libraries, simulators, and software". 2.5 prohibits "separately using the
Apple SDKs or attempting to run any part of the Apple Software on non-Apple-branded hardware". 2.7 prohibits to "install, use or
run the Apple Software or Apple Services on any non-Apple-branded computer or device, or to enable others to do so", and to redistribute
it or make derivative works of it. 2.6 says that Apple has no ownership interest in "Your Applications".

**The rule here.** No file of Apple's is on Linux, in this repository or in any archive made by it: no header, no library, no `.tbd` of
Apple's, copied or converted, and no program of Apple's. Everything that needs one is done on a Mac, once for a version of Blood.

| On Linux | Made by | Whose |
|---|---|---|
| Blood, its std and `ui` | Anomaly | MIT; fetched from its releases, as anywhere |
| `clang`, `ld64.lld`, `llvm-strip` | the LLVM project | Apache 2.0 with LLVM exceptions; the distribution's packages |
| `rcodesign` 0.29.0 | the apple-codesign project | MPL-2.0; its own release, held to a checksum. An independent writing of Apple's signature formats, with none of Apple's code. It carries Apple's public certificates, which Apple publishes for this use |
| ImageMagick, OpenSSL, zip, curl, perl | their projects | the distribution's packages |
| The disk image, the icon file, Finder's layout, the feed's signature | `marrow/image.blood`, `icns.blood`, `binary.blood`, `ds.blood`, `maker.blood` | written here from published descriptions: Apple's Technical Note 1150 for the volume, and the open sources of Darwin |
| **The parts** (below) | `mac/pack.ts`, on a Mac | ours and Blood's, compiled |

**The parts** are one archive, the only thing that ever goes from a Mac to Linux:

- **Four objects** of Blood's `ui`: `wayland_stubs.c`, `shell_mac.m`, `metal_mac.m`, `a11y_mac.m`, MIT, compiled on a Mac by Apple's compiler against
  Apple's SDK, as every Mac program is. Like any compiled program, they hold what the headers' macros and inline functions came to.
- **One object** of ours, `mac/versions.c`: which macOS is running. It stands in for a function of Apple's static library, which is not taken.
- **Stubs**: for each of 14 system libraries a text of a few lines in the format of LLVM's linker, with the library's path, two version numbers and the names of the functions,
  classes and constants *those objects and Blood's std call*. An executable has to state exactly these to run. `mac/pack.ts` does not read Apple's `.tbd` files and
  does not copy from them. It links a program of ours on the Mac and reads that program's own table of imports.
- **The wrapper** `mac/cc.sh`, named `clang` there since Blood optimizes at link time only with a compiler so named, sums and a list of what was made from what.

**What a lawyer should be asked**, in the order of our doubt:

1. *The stubs.* The names come from our own program's table. But Apple's linker, on the Mac, wrote into that table which library has each name, and learned it from Apple's `.tbd` files.
   Our reading: 2.6 leaves that program to us, and a program's list of what it calls is no copy of the SDK. The stricter
   reading, that a list of names and libraries is derived from the SDK, has a way out that costs little: the stubs then say only the libraries' paths, and the names, taken from
   our objects before any linking, are given to the linker as allowed to be found at start (`-U <name>`). Both were built and both check for a misspelt name; the first is what is
   used, since macOS then looks for each name in one library alone.
2. *The objects.* Compiled code goes from a Mac to other machines. That is what distributing any Mac app is. That these are parts of a program and not a program is new here.
3. *"To enable others to".* The parts let someone build for macOS with no Mac. They enable nobody to use Apple's software there, since none is there.
4. *Rented and hosted Macs.* The parts may be made on any Mac the agreement lets its owner use so, GitHub's macOS runners among them.

**The notary** is reached over its web interface, which Apple describes for this very case: "[Eliminate a dependency on macOS in your
notarization workflow](https://developer.apple.com/documentation/notaryapi/submitting-software-for-notarization-over-the-web)". Apple's clock (`timestamp.apple.com`) and the address tickets are fetched from are asked
over the network in the same way.

What we do not do, and would refuse: fetch an SDK, take a `.tbd` from one, use osxcross or a packaged SDK, or run a tool of Apple's on Linux.

## What a person does

```text
sudo apt-get install clang lld llvm imagemagick openssl zip curl perl git    # or: ./marrow tools --for macos
./marrow doctor  --for macos --parts <archive>     # what is missing; the archive is kept, so it is named once
./marrow release --for macos                       # signed ad hoc
./marrow release --for macos --identity maker.p12 --password-file maker.password --profile notary.json
```

- **`--parts`** is the archive of the parts for the app's version of Blood. marrow knows it by its SHA-256 and takes no other; for a version it has none of it says so and stops.
- **`--identity`** is the Developer ID Application certificate with its key, as Keychain Access exports it (`.p12`); **`--password-file`** a file that holds its password.
- **`--profile`** is an App Store Connect key in one file, made once: `rcodesign encode-app-store-connect-api-key -o notary.json <issuer id> <key id> AuthKey_<key id>.p8`.
- Each of the three has to be a file of its owner alone (mode 600): marrow refuses one that others can read. `MARROW_IDENTITY`, `MARROW_PASSWORD_FILE` and `MARROW_PARTS` name them too.

An app with C or Objective-C **of its own** for macOS (`c_sources` under `macos` or `common` in `package.blood`) is refused with that reason: its code reads Apple's
headers, so only a Mac may compile it. The way on is a Mac, or a runner that is one. A dependency with such code is refused by the wrapper when Blood comes to it.

## How it works

Blood builds for `aarch64-apple-darwin` on Linux by itself; what it lacks is a C compiler for macOS and a linker's libraries. It is given one through `BLOOD_CC`, the variable it has
for that. The wrapper hands every call to `clang`, but for two:

- *A C or Objective-C file for macOS.* Its SHA-256 is looked up in the parts. Known, and asked for with the same flags, its object is handed over; else the build stops with the reason.
- *The link.* `ld64.lld` with the stubs in place of a Mac's libraries, `-undefined error`, and the SDK's version the objects were compiled with, by which macOS chooses how a window looks.

So **a name nobody has fails the build**, as on a Mac: `ld64.lld: error: undefined symbol: …`. The other side of that: a Blood whose std begins to call something new fails too until the parts are made again,
and an app that declares a function of macOS of its own (`extern service`) that neither `ui` nor std calls is refused by the linker.

## What a new version of Blood can break

| What changes | What happens |
|---|---|
| Any new version | marrow says it has no parts for it. Make them: `node mac/pack.ts <folder> [<a program built on a Mac>]`, then its version and sum in `marrow/elsewhere.blood` |
| `ui`'s C files or the flags they are compiled with | the wrapper names the file or both sets of flags and stops |
| std calls something new | the linker names it. It goes into `mac/std-names.txt` |
| How Blood asks its C compiler what a file includes (`-E -MD`), or refuses a compiler it does not know | the build stops at the first C file. This is not promised by Blood, and would have to be followed |
| Blood's code for LLVM newer than the distribution's | the linker or `clang` refuses it: a newer LLVM |

## Making the parts

`node mac/pack.ts <folder>` on a Mac with Apple silicon and Xcode's command line tools, about a minute. It leaves the folder and `<folder>.tar.gz`, and says the archive's sum.
They belong where marrow's users can fetch them and marrow's own sum guards them: beside the releases of MarrowKit, or in the image a cloud builds in. Nothing publishes them today.

## Differences from what a Mac makes

- **No dSYM**: `dist/<Name>.symbols` is the program before its names were taken out. `atos -o` reads functions from it, and no lines.
- **Signatures** have pages of 4 KB where codesign has 16 KB, and the feed's lacks an attribute of Apple's that repeats its hash. macOS takes both alike.
- **What only a Mac can say is not said**: `codesign --verify`, `spctl` and `stapler validate` do not run here. `rcodesign verify` finds bytes that are not those signed; the notary judges the rest before anything is served.
- A file whose name has letters with accents, inside the bundle, breaks the signature on a disk image, whoever makes it: a disk image's volume writes such letters its own way. Apple's own tools do the same.
- **`rollback`** believes an earlier feed when the very certificate that signs now signed it. After a renewed certificate, roll back on a Mac.
- **The workflow** `./marrow ci` writes still makes the Mac's app on a Mac runner. Nothing here changes it.
