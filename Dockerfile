# The site as a host runs it: Node builds the pages from this checkout, and site/host.ts serves them.
# What only a Mac can draw is committed (site/drawn.json.gz, site/picture.*.png), so there is no Blood
# here; the build stops when it is older than the sources.
FROM node:24-slim AS build
WORKDIR /repo
COPY . .
RUN npm install --global "$(node -p 'require("./site/package.json").packageManager')" \
  && cd site && pnpm install --frozen-lockfile && pnpm run build

FROM node:24-slim
WORKDIR /site
ENV NODE_ENV=production
COPY --from=build /repo/site/package.json /repo/site/host.ts ./
COPY --from=build /repo/site/dist/client dist/client
USER node
CMD ["node", "host.ts"]
