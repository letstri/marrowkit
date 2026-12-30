# Where proof/seal.sh signs a packed build: Debian 12 with what marrow-seal asks of a machine, and no Blood, clang or ImageMagick.
FROM debian:12-slim
RUN apt-get update -q && apt-get install -qy --no-install-recommends ca-certificates curl nsis openssl perl zip
ENV XDG_CACHE_HOME=/cache
