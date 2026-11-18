# The content agents' image (workers/render.yaml: four Render cron jobs).
# Built with the repository root as the context (see /.dockerignore: only
# workers/ and brand.js are sent). The jobs clone the repo at run time.
FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY workers/package.json workers/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY workers/tsconfig.json ./
COPY workers/src ./src
COPY workers/test ./test
RUN npx tsc -p tsconfig.json && npm prune --omit=dev

FROM node:20-bookworm-slim
# git for the clone, python3 for the agents' own recomputations (the author and
# solver check numeric answers with a script), ca-certificates for HTTPS.
RUN apt-get update && apt-get install -y --no-install-recommends git python3 ca-certificates \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./package.json
COPY supabase/functions/_shared/brand.js /app/shared/brand.js
# Not root: the blind solver's lock on the clone (chmod 000) only holds for a
# non-root user, and the agents never need root.
RUN mkdir -p /home/node/work && chown -R node:node /home/node/work
USER node
ENV NODE_ENV=production WORK_DIR=/home/node/work BRAND_JS=/app/shared/brand.js
# Each cron job sets its command (render.yaml dockerCommand).
CMD ["node", "dist/src/cli.js", "publish"]
