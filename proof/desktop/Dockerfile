# What a desktop needs to be stood in for: a bus, a real store of secrets with its dialog, a window manager, hands (xdotool) and
# Python to play the rest.
FROM marrow-proof-linux
USER root
RUN apt-get update && apt-get install -y --no-install-recommends dbus python3-dbus python3-gi gnome-keyring gcr openbox xdotool x11-utils
USER 1000
