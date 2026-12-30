# What a desktop needs to be stood in for: a bus, a real store of secrets, and Python to play the rest.
FROM marrow-proof-linux
USER root
RUN apt-get update && apt-get install -y --no-install-recommends dbus python3-dbus python3-gi gnome-keyring
USER 1000
