# Single image, two commands (web default; worker via compose command override).
# tsx-run monorepo: the runtime needs source + the full pnpm workspace
# node_modules symlink tree (incl. devDeps for tsx). Install AFTER copying
# source in one stage — copying source over a separately-installed node_modules
# clobbers pnpm's per-package symlinks (zod et al. go missing at runtime).
FROM node:22-alpine
RUN corepack enable
WORKDIR /app

COPY . .
# .npmrc pins use-node-version for dev machines; in here it makes pnpm try to
# download a glibc Node onto musl (ERR_PNPM_MUSL). The image's Node is the pin.
RUN sed -i '/^use-node-version/d' .npmrc && pnpm install --frozen-lockfile

# Build the dashboard SPA (served static by web at /app)
RUN pnpm --filter @lifepress/web build:app

ENV NODE_ENV=production
EXPOSE 3000
# Use the workspace tsx via pnpm --filter (runs in the package dir → src/index.ts,
# not apps/web/src/index.ts). npx would re-download tsx.
CMD ["pnpm", "--filter", "@lifepress/web", "exec", "tsx", "src/index.ts"]
