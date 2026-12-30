# Where seal/build.sh builds marrow-seal: the oldest system it is to run on or older, so its C library is that one's.
FROM ubuntu:22.04 AS build
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update -q && apt-get install -qy --no-install-recommends binutils ca-certificates curl git libc6-dev xz-utils
# Blood asks for a newer clang than this system has: LLVM's own, its key known by its checksum.
RUN curl -fsSL --proto =https --retry 3 -o /etc/apt/trusted.gpg.d/llvm.asc https://apt.llvm.org/llvm-snapshot.gpg.key && \
  echo "8b2a587ffd672c4687e7581dad4b2f6c1bb2ad6b480cd9771ba2ff48e0b8c75d  /etc/apt/trusted.gpg.d/llvm.asc" | sha256sum -c - && \
  echo "deb http://apt.llvm.org/jammy/ llvm-toolchain-jammy-19 main" > /etc/apt/sources.list.d/llvm.list && apt-get update -q && \
  apt-get install -qy --no-install-recommends clang-19 lld-19 && ln -s /usr/bin/clang-19 /usr/local/bin/clang && ln -s /usr/bin/ld.lld-19 /usr/local/bin/ld.lld
COPY install.sh /opt/
ARG BLOOD
RUN sh /opt/install.sh --version "$BLOOD"
ENV PATH=/root/.blood/bin:/usr/local/bin:/usr/bin:/bin
COPY marrow /work/marrow
COPY update /work/update
COPY valid /work/valid
COPY seal /work/seal
WORKDIR /work
RUN printf 'Workspace { members: ["marrow", "update", "valid", "seal"], toolchain: "%s" }\n' "$BLOOD" > workspace.blood
ARG NAME
RUN blood pkg lock && blood build seal.main --release -o "/out/$NAME" && strip "/out/$NAME"

FROM scratch
COPY --from=build /out/ /
