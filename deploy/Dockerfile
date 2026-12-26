# The site and its list. Build it from the root of the
# repository: docker build -f deploy/Dockerfile -t ku-cards .
#
# The final image has Node and these files. It has no shell, no package manager
# and no root user. Both images are pinned: Dependabot proposes the new ones.
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS files
WORKDIR /app
# There is nothing to install: only the build of the cards has dependencies.
COPY package.json ./
COPY site ./site
COPY server ./server
RUN mkdir -m 700 /data

FROM gcr.io/distroless/nodejs24-debian13:nonroot@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 DB_PATH=/data/printed.db
WORKDIR /app
COPY --from=files /app ./
COPY --from=files --chown=65532:65532 /data /data
USER 65532:65532
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD ["/nodejs/bin/node", "-e", "fetch('http://127.0.0.1:3000/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
# Node itself refuses to start another program or to touch any other file.
CMD ["--permission", "--allow-fs-read=/app", "--allow-fs-read=/data", "--allow-fs-write=/data", "server/main.mjs"]
