# Frontend test image. Built and run by tests/run.py; build context is the repo root.
# NODE_VERSION is set in compose.yml only.
ARG NODE_VERSION
FROM docker.io/library/node:${NODE_VERSION}-slim

WORKDIR /repo
ENV CI=true

# Dependency layer first; the image's Yarn 1 hands off to the committed Yarn 4 (.yarnrc.yml yarnPath).
# --immutable fails if yarn.lock is out of date.
COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn/releases .yarn/releases
RUN yarn install --immutable

# eslint.config.js reads its ignore list from .gitignore.
COPY vite.config.js eslint.config.js .gitignore index.html ./
COPY scripts scripts
COPY src src
COPY public public
COPY tests tests

# vite.config.js's shader plugin generates the shader JS when Vitest starts. Arguments come from the selected config.
# compose.yml's frontend-lint and frontend-build reuse this image with their own entrypoint.
ENTRYPOINT ["node_modules/.bin/vitest", "run"]
