# marrow-seal

Signs what `./marrow pack` left, on Linux, where nothing of the app's project may run. It reads one folder, takes a step a call, and each step may be
run again. Apple's notary is not its business: it never sees that key.

```text
marrow-seal sign   --in <folder> --identity <file.p12> --password-file <file>    # <folder>/<Name>.app, unpacked there from app.tar
marrow-seal zip    --in <folder>                                                 # <folder>/out/<Name>-<version>-arm64.zip
     … the zip to the notary, then: rcodesign staple <folder>/<Name>.app, and zip again
marrow-seal image  --in <folder> --identity <file.p12> --password-file <file>    # <folder>/out/<Name>-<version>-arm64.dmg, signed
     … the image to the notary, then: rcodesign staple on it
marrow-seal feeds  --in <folder> --identity <file.p12> --password-file <file>    # the checksums, the feed and its shares of 5, 25 and 50
marrow-seal feeds  --in <folder> --key <file>                                    # for Linux: the packages signed as well; for Windows see below
marrow-seal public --key <file>                                                  # the public half, as marrow.json has it
```

For Windows `feeds` is the whole: `<folder>/<Name>`, unpacked there from `app.tar`, is sealed with the key, and then its zip and its installer are made of it.
They are in no way signed for Windows itself: a certificate's signature on the programs would come before the seal, which holds their checksums.

- `--json` ends with `{"ok":true,"files":["…"]}`, the names made in `out`, or `{"ok":false,"error":"…"}`. The exit code is 2 for what was refused before
  anything was done, 1 for a step that failed.
- `plan.json` is refused with a key it does not know, one that is missing, or a name that leaves the folder; the bundle with a link in it, or another
  id, version or build than the plan's.
- The files of keys and passwords have to be their owner's alone (mode 600).
- Needed at run time: `openssl`, `zip`, `curl`, `perl` and rcodesign, which is fetched once and held to its SHA-256, or named by `MARROW_RCODESIGN`.
- For Windows also `makensis`, NSIS 3.08 or newer (Debian's `nsis`), and a locale of UTF-8. Nothing of a plan is a word of NSIS's: a text with a dollar is refused.
- `--no-timestamp` is for tests: the notary refuses what was signed so.

The program is marrow's own steps, called with no description:

```blood
namespace seal

pub fn main() -> u8 { provide { std.sys.Host } { marrow.seal_main() } }
```

`sh seal/build.sh <folder>` builds it for x64 and arm64 in Docker, on Ubuntu 22.04. `sh proof/seal.sh` proves it on a Mac: an app is packed there, signed
in a container that has no Blood, and read by macOS's own tools.
