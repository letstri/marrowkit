#!/bin/sh
# What Blood takes for its compiler (BLOOD_CC) when marrow makes a macOS program on Linux. Everything is clang's own
# work but two things: the C and Objective-C of Blood's ui, which need Apple's headers, are not compiled but taken from
# the pack, objects made on a Mac from the very same source with the very same flags; and a link is given the pack's
# stubs in place of a Mac's libraries. It stands in the pack's own folder (mac/pack.ts put it there), named clang: Blood takes no other for link-time
# optimization.
set -eu
clang=${MARROW_CLANG:-clang}
case " $* " in *" --target=arm64-apple-macosx"*) ;; *) exec "$clang" "$@" ;; esac
pack=${0%/*}
# Blood keeps a compiler's words to itself, so why is also written where marrow reads it.
no() { echo "$1" >&2; [ -z "${MARROW_WHY:-}" ] || echo "$1" > "$MARROW_WHY"; exit 1; }
for last; do :; done
case $last in
*.c | *.m | *.mm | *.cc | *.cpp)
  sum=$(sha256sum "$last")
  line=$(grep " from ${sum%% *} " "$pack/manifest") || no "$last is C or Objective-C for macOS, which only a Mac may compile: build this app on a Mac, or on a runner that is one."
  name=$(echo "$line" | cut -d ' ' -f 2)
  # Made with the same flags, or it is another object.
  want=$(echo "$line" | cut -d ' ' -f 6- | tr ' ' '\n' | sort)
  have=$(was=; for a; do [ "$was" = -Xclang ] || case $a in --target=* | -O* | -std=* | -f* | -m*) echo "$a" ;; esac; was=$a; done | grep -v -e '^-flto' -e '^-fdiagnostics' | sort -u)
  [ "$want" = "$have" ] || no "$name was made with other flags than Blood asks for now: $(echo $have), not $(echo $want)"
  to="" deps="" seen="" was=""
  for a; do
    case $was in -o) to=$a ;; -MF) deps=$a ;; -Xclang) case $a in -*) ;; *) seen=$a ;; esac ;; esac
    was=$a
  done
  # What the object is made of: its source. The headers it read were read when the pack was made.
  [ -z "$deps" ] || printf '%s: %s\n' "$to" "$last" > "$deps"
  [ -z "$seen" ] || : > "$seen"
  case " $* " in *" -c "*) cp "$pack/objects/$name" "$to" ;; esac
  exit ;;
esac
case " $* " in *" -c "* | *" -S "* | *" -E "* | *" --version "* | *" -v "* | *" -dumpmachine "*) exec "$clang" "$@" ;; esac
sdk=$(sed -n 's/^sdk //p' "$pack/manifest")
# A program with a window needs three more than it names; a Mac's own linker finds them by Apple's stubs.
more=""
case " $* " in *" -framework "*) more="-framework CoreFoundation -framework Foundation -lobjc" ;; esac
# shellcheck disable=SC2086
exec "$clang" "$@" "$pack/objects/versions.o" -fuse-ld=lld -isysroot "$pack/sysroot" $more \
  "-Wl,-platform_version,macos,15.0,$sdk" -Wl,-fixup_chains -Wl,-undefined,error
