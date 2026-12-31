#!/bin/sh
# Run in a clean container of some system by proof/linux.sh: installs what a person would, opens the application under a
# virtual display and gives a picture of its window.
#
#   open.sh deb|appimage <file> <the picture> <the program's name> [too-old]
#
# With too-old the system's driver may not be able to draw the window: that has to be said, and with the newer one of Debian's backports it opens.
set -eu
kind=$1 file=$2 picture=$3 name=$4
export DEBIAN_FRONTEND=noninteractive
{
  if command -v apt-get; then
    apt-get update -q
    apt-get install -qy --no-install-recommends xvfb xdotool imagemagick
    # As a person does it: apt brings what the .deb asks for, and nothing here names it.
    if [ "$kind" = deb ]; then apt-get install -qy --no-install-recommends "$file"
    else apt-get install -qy --no-install-recommends fuse3 libfontconfig1 libfreetype6 libharfbuzz0b libwayland-client0 libxcb1 libvulkan1 mesa-vulkan-drivers; fi
  else
    dnf install -qy epel-release || true
    dnf install -qy --allowerasing xorg-x11-server-Xvfb xdotool ImageMagick fuse3 fontconfig freetype harfbuzz libwayland-client libxcb vulkan-loader mesa-vulkan-drivers
  fi
} > /tmp/install.log 2>&1 || { tail -30 /tmp/install.log >&2; exit 1; }
Xvfb :7 -screen 0 1280x860x24 > /dev/null 2>&1 &
export DISPLAY=:7
sleep 1
if [ "$kind" = deb ]; then program=$name; else cp "$file" /tmp/app.AppImage; chmod 755 /tmp/app.AppImage; program=/tmp/app.AppImage; fi
if [ "${5:-}" = too-old ]; then
  # An x86 machine's driver of the same age can draw it: then the app is still open, and what follows looks at it.
  code=0; timeout 60 "$program" > /tmp/said 2>&1 || code=$?
  [ $code != 0 ] || { echo "it opened with a driver that cannot draw it" >&2; exit 1; }
  if [ $code != 124 ]; then
    grep -q 'Install a newer Mesa' /tmp/said || { cat /tmp/said >&2; exit 1; }
    echo 'deb http://deb.debian.org/debian bookworm-backports main' > /etc/apt/sources.list.d/backports.list
    { apt-get update -q && apt-get install -qy --no-install-recommends -t bookworm-backports mesa-vulkan-drivers; } > /tmp/install.log 2>&1 || { tail -30 /tmp/install.log >&2; exit 1; }
  fi
fi
"$program" > /tmp/said 2>&1 &
i=0
until xdotool search --onlyvisible --class . > /tmp/windows 2> /dev/null && [ -s /tmp/windows ]; do
  i=$((i + 1))
  [ $i -lt 60 ] || { echo "no window came" >&2; cat /tmp/said >&2; exit 1; }
  sleep 0.5
done
# Drawn in software on a busy machine the first frame takes a while. A picture of one colour is a window that draws nothing.
i=0
while :; do
  sleep 2
  import -window root "$picture" 2> /dev/null || magick import -window root "$picture"
  colours=$(identify -format %k "$picture")
  [ "$colours" -le 50 ] || break
  i=$((i + 1))
  [ $i -lt 45 ] || { echo "the window drew $colours colours" >&2; cat /tmp/said >&2; exit 1; }
done
sleep 2
import -window root "$picture" 2> /dev/null || magick import -window root "$picture"
xdotool getwindowname "$(tail -1 /tmp/windows)"
if [ "$kind" = deb ]; then apt-get remove -qy "$name" > /dev/null 2>&1; [ ! -e "/usr/lib/$name" ] || { echo "removing it leaves files" >&2; exit 1; }; fi