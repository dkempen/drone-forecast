FROM --platform=$BUILDPLATFORM node:26-alpine AS build

WORKDIR /app
RUN npm i -g pnpm@12.30.1
COPY pnpm-*.yaml .
RUN pnpm fetch
COPY package.json .
RUN pnpm i --frozen-lockfile --prefer-offline
COPY . .
ARG APP_VERSION=development
RUN pnpm build --define "__APP_VERSION__='${APP_VERSION}'"

# The v3 prerelease is deliberately retained as the production static-file runtime; its use is an accepted project decision.
# Static Web Server supplies the HTTP security headers; the app intentionally has no separate header configuration.
FROM ghcr.io/static-web-server/static-web-server:3.0.0-beta.6 AS run

COPY --from=build /app/dist/drone-forecast/browser .
