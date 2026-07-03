# One image, two commands: web (default) and worker.
FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/
COPY apps/worker/package.json apps/worker/
COPY packages/db/package.json packages/db/
COPY packages/core/package.json packages/core/
COPY packages/federation/package.json packages/federation/
RUN pnpm install --frozen-lockfile --prod=false

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps ./apps
COPY --from=deps /app/packages ./packages
COPY tsconfig.base.json package.json pnpm-workspace.yaml ./
COPY packages ./packages
COPY apps ./apps
EXPOSE 3000
# Migrations run on web boot (advisory-lock guarded); worker just starts.
CMD ["npx", "tsx", "apps/web/src/index.ts"]
