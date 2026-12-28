# Where proof/elsewhere.sh makes a macOS app: Linux, with what docs/MAC-ON-LINUX.md asks for and nothing else.
FROM ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update -q && apt-get install -qy --no-install-recommends ca-certificates clang curl git imagemagick lld llvm openssl perl time xz-utils zip
COPY install.sh /opt/
ARG BLOOD
RUN sh /opt/install.sh --version "$BLOOD"
ENV PATH=/root/.blood/bin:/usr/local/bin:/usr/bin:/bin
