# Package the Angular build artifact produced by the CI checks job.
# The v3 prerelease is deliberately retained as the production static-file runtime; its use is an accepted project decision.
# Additional final-image scanning is intentionally omitted: the runtime image is already minimal and its base image is scanned.
FROM ghcr.io/static-web-server/static-web-server:3.0.0-beta.7@sha256:855f169e36828a793fc4458ad685fa6b036a1f934c35ce647097a35192a65ef2

COPY docker/sws.toml .
COPY dist/drone-forecast/browser /public

USER 10001:10001
