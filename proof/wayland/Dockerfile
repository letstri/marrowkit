# Two real Wayland desktops, as they are now: GNOME's compositor and KDE's, each with XWayland, and what shows their windows.
FROM ubuntu:26.04
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -qy --no-install-recommends dbus libglib2.0-bin mutter kwin-wayland xwayland xvfb xdotool x11-utils python3-gi mesa-vulkan-drivers fonts-dejavu-core libxkbcommon0 libfontconfig1 libharfbuzz0b libxcb-randr0 procps
RUN useradd -m me
USER me
