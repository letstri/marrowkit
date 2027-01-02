#!/bin/sh
# Installs marrow, the command line of MarrowKit, into ~/.marrow/bin.
#
#   curl -fsSL https://marrowkit.com/install.sh | sh
#   curl -fsSL https://marrowkit.com/install.sh | sh -s -- --version 0.1.0
#
# --version <x.y.z>  that version, not the newest (or MARROW_VERSION)
#
# It takes no root. Outside ~/.marrow it writes one line, in your shell's file, which puts marrow on
# the PATH (in a GitHub run, for its next steps), and for the terminal that is open a link in a folder
# of commands that its PATH has already. It checks the file against a list signed by
# MarrowKit, whose public key is below. Blood is offered where it is missing, and never got unasked.

# Everything is in functions, and the last line calls them: cut off half way, this does nothing.

FILES='https://dl.marrowkit.com/cli'
KEY='-----BEGIN PUBLIC KEY-----
MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAt/Y2iJn3FBMkdisjqKuv
ERfksL8eNEW/PqmIZ1BWr+fLHohoeTlVSDzh7cwdb4F441IkNrqeHPpJaflMhQR5
iUhNaa84Ru4p3z38RAmRR3x4eIDrKeA43otNxkERa6mvJeT+Kahb+AFW0n69xoZF
6pPxRIc2gkp78Fllc+3TvXJ28omqbmYgK6x+pOl52KVBVbmOxvq0Nw3PpbD40IIG
UIxwUQrf7bgEYSfD5MieeySDR1KR0nnAWnCAGzJrhifHVYdeWNP1P2jCtRaT+5t/
viPCV+QY9U7PsawEVIT5am+UcJ4gV1ZrRRYnueHD0QT0T9TSZsuh97vI2CKUrGfx
pIwbmMJVQu3NIgKhfP5GkNjDGx9W0M/cHEdo9VwMjYVnz9FXd+b+8M0LmRJqCr1o
bH+KjdpMyFSsVAdXkvTRyW57kZ78U/UL+grfiburFE9IFkG/1oFevb6xqkpTb6y2
mD/VKkj0rEy9tIn61TdXYQ/Mc1Jhcjj+WN3pib4wxnVxAgMBAAE=
-----END PUBLIC KEY-----'

say() { printf '%s\n' "$*" >&2; }
stop() {
  say "marrow: $1"
  if [ -n "${2:-}" ]; then say "next: $2"; fi
  exit "${3:-2}"
}

fetch() { # <name> <file> <most bytes>
  case "$FILES" in
    http://127.0.0.1:*) proto='=http' ;;
    *) proto='=https' ;;
  esac
  # The limit of the shell too, in blocks of 512 bytes: a curl before 8.4 does not end a file whose
  # size the server does not say, and it would fill the disk.
  (
    trap '' XFSZ
    ulimit -f "$(($3 / 512 + 1))"
    exec curl -fsS --proto "$proto" --max-filesize "$3" --connect-timeout 20 \
      --speed-limit 1000 --speed-time 60 -o "$2" "$FILES/$1"
  ) 2>/dev/null ||
    stop "$FILES did not give $1 whole. Nothing was changed." 'the same command again' 4
  # The size again: a server need not say it beforehand.
  if [ "$(wc -c <"$2")" -gt "$3" ]; then
    stop "$FILES gave a $1 that is too large. Nothing was changed." '' 4
  fi
}

target() {
  case "$(uname -s)" in
    Darwin) os=darwin ;;
    Linux) os=linux ;;
    *) stop 'This installer is for macOS and Linux. On Windows: irm https://marrowkit.com/install.ps1 | iex' ;;
  esac
  case "$(uname -m)" in
    arm64 | aarch64) arch=arm64 ;;
    x86_64 | amd64) arch=x64 ;;
    *) stop "There is no marrow for the processor $(uname -m)." ;;
  esac
  # A terminal under Rosetta says x86_64 on a Mac that is not.
  if [ "$os" = darwin ] && [ "$(sysctl -n hw.optional.arm64 2>/dev/null)" = 1 ]; then arch=arm64; fi
  musl=''
  if [ "$os" = linux ] && { [ -f /etc/alpine-release ] || ldd /bin/ls 2>/dev/null | grep -q musl; }; then
    musl=-musl
  fi
  printf '%s-%s%s' "$os" "$arch" "$musl"
}

is_version() { printf '%s\n' "$1" | grep -Eqx '[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}'; }

# Whether $1 is older than $2.
is_older() {
  [ "$1" != "$2" ] &&
    [ "$(printf '%s\n%s\n' "$1" "$2" | sort -t. -k1,1n -k2,2n -k3,3n | head -n 1)" = "$1" ]
}

# Puts ~/$1/bin on the PATH of the terminals to come, by a line marked $2 in the shell's file.
add_path() {
  if [ -n "${GITHUB_PATH:-}" ]; then
    printf '%s\n' "$HOME/$1/bin" >>"$GITHUB_PATH"
    return
  fi
  line="export PATH=\"\$HOME/$1/bin:\$PATH\" # $2"
  case "${SHELL:-}" in
    */zsh) file="${ZDOTDIR:-$HOME}/.zshrc" ;;
    */bash) if [ "$(uname -s)" = Darwin ]; then file="$HOME/.bash_profile"; else file="$HOME/.bashrc"; fi ;;
    */fish)
      file="${XDG_CONFIG_HOME:-$HOME/.config}/fish/config.fish"
      line="fish_add_path \"\$HOME/$1/bin\" # $2"
      mkdir -p "$(dirname "$file")"
      ;;
    *) file="$HOME/.profile" ;;
  esac
  if ! grep -qsF "$line" "$file"; then
    printf '\n%s\n' "$line" >>"$file"
    say "Added $2 to the PATH in $file"
  fi
}

# Makes marrow a command of this very terminal, by a link in a folder of its PATH. Only where commands are usually put,
# and never over what is not ours. Homebrew's own folder is the last: brew refuses to link over a file there.
link_here() {
  for dir in "$HOME/.local/bin" "$HOME/bin" /usr/local/bin /opt/homebrew/bin; do
    case ":${PATH:-}:" in *":$dir:"*) ;; *) continue ;; esac
    if [ ! -d "$dir" ] || [ ! -w "$dir" ]; then continue; fi
    link="$dir/marrow"
    if [ "$(readlink "$link" 2>/dev/null || true)" != "$bin/marrow" ]; then
      if [ -e "$link" ] || [ -L "$link" ]; then continue; fi
      ln -s "$bin/marrow" "$link" 2>/dev/null || continue
    fi
    if [ "$(command -v marrow || true)" = "$link" ]; then return 0; fi
    # Somebody else's marrow stands before it in the PATH.
    rm -f "$link"
  done
  return 1
}

# The line that has this terminal read what add_path wrote.
reading() {
  case "${SHELL:-}" in
    */zsh | */bash | */fish) how=source ;;
    *) how=. ;;
  esac
  case "$file" in
    *[!A-Za-z0-9/._-]*) printf "%s '%s'" "$how" "$file" ;;
    *) printf '%s %s' "$how" "$file" ;;
  esac
}

# What apps are made with, where it is missing: said, and Blood offered to a person who is there.
offer_blood() {
  if [ "$(uname -s)" = Darwin ] && ! xcode-select -p >/dev/null 2>&1; then
    say "Apps are linked with Apple's tools, which are not on this Mac. To get them: xcode-select --install"
  fi
  if command -v blood >/dev/null 2>&1 || [ -x "$HOME/.blood/bin/blood" ]; then return; fi
  get='curl -fsSL https://blood-lang.org/install.sh | sh'
  say 'Apps are written in Blood, which is not on this machine.'
  answer=''
  # Standard input is this very file, so the question goes to the terminal itself.
  if [ -z "${CI:-}" ] && (: </dev/tty) 2>/dev/null; then
    printf 'Get it now, by %s ? (y/N) ' "$get" >/dev/tty
    read -r answer </dev/tty || answer=''
  fi
  case "$answer" in
    y | Y | yes)
      if sh -c "$get" </dev/null; then add_path .blood blood; else say "Blood was not installed. To try again: $get"; fi
      ;;
    *) say "To get it: $get" ;;
  esac
}

main() {
  set -eu
  umask 022
  version="${MARROW_VERSION:-}"
  while [ $# -gt 0 ]; do
    case "$1" in
      --version)
        [ $# -ge 2 ] || stop '--version takes a version, as 0.1.0.'
        version="$2"
        shift
        ;;
      --version=*) version="${1#*=}" ;;
      *) stop "Unknown option: $1. There is --version <x.y.z>." ;;
    esac
    shift
  done
  [ -z "$version" ] || is_version "$version" || stop "\"$version\" is no version, as 0.1.0 is."
  [ -z "${SUDO_USER:-}" ] || stop 'marrow is installed for a person and takes no root.' 'the same command without sudo'
  [ -n "${HOME:-}" ] || stop 'HOME is not set.'
  for tool in curl openssl gzip; do
    command -v "$tool" >/dev/null 2>&1 ||
      stop "This needs $tool, to fetch the file and check that it is ours." "install $tool with your system's packages, then the same command"
  done

  bin="$HOME/.marrow/bin"
  mkdir -p "$bin"
  # Beside its place, so that the last step is a rename, whole or not at all.
  work="$(mktemp -d "$HOME/.marrow/.install.XXXXXX")"
  trap 'rm -rf "$work"' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM HUP

  printf '%s\n' "$KEY" >"$work/key.pem"
  from="${version:+$version/}"
  fetch "${from}list.txt" "$work/list.txt" 65536
  [ "$(sed -n 1p "$work/list.txt")" = 'marrow-list 1' ] ||
    stop 'The list of files is of a form this installer does not know. Nothing was changed.' 'fetch the installer again' 4
  listed="$(sed -n '2s/^version //p' "$work/list.txt")"
  is_version "$listed" || stop 'The list of files names no version. Nothing was changed.' '' 4
  [ -z "$version" ] || [ "$version" = "$listed" ] ||
    stop "The list of files is of $listed, not of $version. Nothing was changed." '' 4
  # Beside the version's own list, so that a list kept a while never meets another's signature.
  fetch "$listed/list.txt.sig" "$work/list.sig" 4096
  openssl dgst -sha256 -verify "$work/key.pem" -signature "$work/list.sig" "$work/list.txt" >/dev/null 2>&1 ||
    stop 'The list of files is not signed by MarrowKit. Nothing was changed.' '' 4

  had="$("$bin/marrow" --version 2>/dev/null | sed -n 's/^marrow //p' || true)"
  if is_version "$had" && is_older "$listed" "$had"; then
    [ -n "$version" ] || stop "marrow $had is here, newer than $listed, the one that is out. It stays." "--version $listed, to go back to it"
    say "Going back from marrow $had to $listed, as asked."
  fi

  name="marrow-$listed-$(target).gz"
  line="$(awk -v name="$name" '$1 == "file" && $4 == name' "$work/list.txt")"
  [ -n "$line" ] || stop "marrow $listed has no file for this machine ($(target))."
  sum="$(printf '%s\n' "$line" | awk 'NR == 1 { print $2 }')"
  bytes="$(printf '%s\n' "$line" | awk 'NR == 1 { print $3 }')"
  case "$bytes" in '' | *[!0-9]*) stop 'The list of files is not whole. Nothing was changed.' '' 4 ;; esac

  say "Fetching marrow $listed"
  fetch "$listed/$name" "$work/marrow.gz" "$bytes"
  [ "$(openssl dgst -sha256 <"$work/marrow.gz" | sed 's/^.*= *//')" = "$sum" ] ||
    stop "$name is not the file the list names. Nothing was changed." 'the same command again' 4
  gzip -dc "$work/marrow.gz" >"$work/marrow"
  chmod 755 "$work/marrow"
  if [ "$("$work/marrow" --version 2>/dev/null)" != "marrow $listed" ]; then
    # What Alpine leaves out and the program needs.
    [ -z "$(target | grep musl || true)" ] || stop "marrow $listed does not start on this machine. Nothing was changed." 'apk add libstdc++, then the same command'
    stop "marrow $listed does not start on this machine. Nothing was changed."
  fi
  mv -f "$work/marrow" "$bin/marrow"
  say "Installed marrow $listed in $bin/marrow"

  case ":${PATH:-}:" in
    *":$bin:"*) is_new=no ;;
    *) is_new=yes; add_path .marrow marrow ;;
  esac
  offer_blood
  if [ "$is_new" = no ] || [ -n "${CI:-}${TF_BUILD:-}${GITHUB_PATH:-}" ]; then return; fi
  link_here || say "To use marrow in this terminal:  $(reading)"
  say 'Then: marrow new notes'
}

main "$@"
