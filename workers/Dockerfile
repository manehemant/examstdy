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
# git for the harness's clones; setpriv (util-linux) to drop the agents to
# their own uids; ca-certificates for HTTPS. No python3: agents have no shell.
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates util-linux \
  && apt-get clean && rm -rf /var/lib/apt/lists/*
# Two unprivileged users (security review 2026-11-18): `agent` runs the
# author and reviewers, `solver` the blind solver. Neither can read the
# harness's environment (/proc/<pid>/environ of root), its clone (0700) or
# each other's folders.
RUN useradd --system --uid 10001 --create-home --home-dir /home/agent --shell /usr/sbin/nologin agent \
  && useradd --system --uid 10002 --create-home --home-dir /home/solver --shell /usr/sbin/nologin solver \
  && mkdir -p /work && chmod 0711 /work
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./package.json
COPY supabase/functions/_shared/brand.js /app/shared/brand.js
RUN chown -R root:root /app && chmod -R go-w /app
# The harness runs as root: it holds the secrets and drops each agent to its
# uid with setpriv --no-new-privs; agents get an environment built from
# nothing and reach Anthropic only through the harness's key-adding proxy.
ENV NODE_ENV=production WORK_DIR=/work BRAND_JS=/app/shared/brand.js AGENT_ISOLATION=uid AGENT_USER=agent SOLVER_USER=solver
# Each cron job sets its command (render.yaml dockerCommand).
CMD ["node", "dist/src/cli.js", "publish"]
