# Where proof/linux.sh builds and proves: the system marrow's own workflow builds on, with what that installs, and a display.
FROM ubuntu:22.04
ENV DEBIAN_FRONTEND=noninteractive
COPY install-linux.sh install.sh /opt/
RUN sh /opt/install-linux.sh && apt-get install -qy --no-install-recommends desktop-file-utils fonts-dejavu-core fuse3 mesa-vulkan-drivers x11-utils xauth xdotool xvfb
COPY --from=node:24-bookworm-slim /usr/local/bin/node /usr/local/bin/node
RUN useradd -m maker && mkdir /other-disk
USER maker
ARG BLOOD
RUN sh /opt/install.sh --version "$BLOOD"
ENV PATH=/home/maker/.blood/bin:/usr/local/bin:/usr/bin:/bin
