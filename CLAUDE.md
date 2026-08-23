# LifePress

Personal solo project. Mitch is the only developer and the deploy target is his
own single droplet, so the workflow is optimized for speed, not review gates.

## Standing authorization (no need to ask)

- **Commit after each logical change**, without asking. Concise message, present
  tense (the global writing-style rules still apply). This overrides the global
  "commit only when the user asks" default for this repo.
- **Deploy without asking** by running `scripts/deploy.sh` (rsync working tree →
  droplet, then `docker compose up -d --build`). Deploy when a change is built,
  verified, and committed.
- `git push` is likewise pre-authorized.

Skip the hunk pre-PR review dance and PR-based workflow here — there are no PRs;
changes go straight to the branch and out via the deploy script.

## Hosts

- SSH/droplet name: `mitchmckenna.com`. App is SERVED at `https://lifepress.me`
  (probe/curl that, not mitchmckenna.com).
- App API mounted at `/api/v1`. The session guard 401s all unauthed
  `/api/v1/*` before route matching, so a 401 does NOT prove a route exists — to
  confirm a route shipped, grep the live container:
  `ssh mitchmckenna.com "cd /opt/lifepress && docker compose exec -T web grep -c '<pattern>' apps/web/src/api/index.ts"`
  (web runs the TS source via tsx; there is no compiled dist for the API).

## Checks before deploy

- `apps/web`: `npx tsc --noEmit && npx tsc -p src/dashboard --noEmit`, and
  `npx @biomejs/biome check <changed files>`.
- Native SPA lives in `apps/web/dist-native` (build with `NATIVE=1 vite build`,
  then `npx cap copy ios`). The server rebuilds its own web assets on deploy.
