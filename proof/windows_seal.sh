#!/bin/sh
# What proof/windows_pack.ps1 packed on Windows, signed here on Linux by marrow-seal, with nothing of its project. Run by
# .github/workflows/windows.yml; anywhere with Docker it is:
#
#   sh proof/windows_seal.sh <folder with 41, 42 and stand.pem>      leaves <folder>/41/out and 42/out
set -eu
root=$(cd "$(dirname "$0")/.." && pwd -P)
at=$(cd "$1" && pwd -P)
case $(docker version -f '{{.Server.Arch}}') in arm64) arch=arm64 ;; *) arch=x64 ;; esac
sh "$root/seal/build.sh" "$at/bin" $arch
image=marrow-proof-seal
docker build -q -t "$image" "$root/proof/seal" > /dev/null
cat > "$at/in.sh" <<'IN'
set -eu
export LANG=C.UTF-8
chmod 600 stand.pem
openssl genpkey -algorithm ed25519 -out other.pem
chmod 600 other.pem
refused() { what=$1 says=$2; shift 2; if said=$(marrow-seal feeds --json "$@" 2>&1); then echo "$what was taken"; exit 1; fi; case $said in *"$says"*) echo "refused: $what" ;; *) echo "$what: $said"; exit 1 ;; esac; }
for n in 41 42; do
  tar -xf $n/app.tar -C $n
  refused "a key that the app does not name" "marrow.json has to name the key" --in $n --key other.pem
  # Twice over, since a service that lost its answer asks again.
  for i in 1 2; do marrow-seal feeds --in $n --key stand.pem --json; done
  (cd $n/out && sha256sum -c SHA256SUMS-windows-x64.txt && ls -l)
done
cp -R 42 43
sed 's/"maker": ""/"maker": "$%HOME%"/' 42/plan.json > 43/plan.json
refused "a word that NSIS would read" "dollar" --in 43 --key stand.pem
cp 42/plan.json 43/plan.json
ln -s /etc/passwd "43/Stand In/current/passwd"
refused "a folder with a link in it" "neither a file nor a folder" --in 43 --key stand.pem
rm -rf 43 other.pem
IN
docker run --rm -v "$at:/w" -v "$at/bin/marrow-seal-linux-$arch:/usr/local/bin/marrow-seal:ro" -w /w "$image" sh in.sh
rm "$at/in.sh"
