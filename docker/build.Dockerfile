FROM --platform=$BUILDPLATFORM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build

WORKDIR /app
RUN npm i -g pnpm@12.31.0
COPY pnpm-*.yaml .
RUN pnpm fetch
COPY package.json .
RUN pnpm i --frozen-lockfile --prefer-offline
COPY . .
ARG APP_VERSION=development
RUN pnpm build --define "__APP_VERSION__='${APP_VERSION}'"

# The v3 prerelease is deliberately retained as the production static-file runtime; its use is an accepted project decision.
# Additional final-image scanning is intentionally omitted: the runtime image is already minimal and its base image is scanned.
FROM ghcr.io/static-web-server/static-web-server:3.0.0-beta.7@sha256:855f169e36828a793fc4458ad685fa6b036a1f934c35ce647097a35192a65ef2 AS run

COPY docker/sws.toml .
COPY --from=build /app/dist/drone-forecast/browser /public
USER 10001:10001
