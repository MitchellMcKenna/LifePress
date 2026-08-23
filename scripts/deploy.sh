#!/usr/bin/env bash
# Deploy LifePress to the production droplet.
#
#   rsync the working tree → /opt/lifepress, then rebuild the containers.
#
# Excludes mirror .dockerignore so the server keeps its own .env and the real
# media-uploads (rsync --delete protects excluded paths). No migration step:
# the web container runs migrations at startup. SSH host is the droplet name
# (mitchmckenna.com); the app is served at https://lifepress.me.
set -euo pipefail

HOST="${LIFEPRESS_DEPLOY_HOST:-mitchmckenna.com}"
DEST="/opt/lifepress/"
cd "$(dirname "$0")/.."

echo "→ rsync to ${HOST}:${DEST}"
rsync -az --delete \
  --exclude=node_modules --exclude='**/node_modules' --exclude=.git \
  --exclude=dist --exclude=dist-app --exclude=.env --exclude=.env.local \
  --exclude=media-uploads --exclude=coverage --exclude=.turbo \
  --exclude=application --exclude=system --exclude=public --exclude='*.pbf' \
  --exclude=ios --exclude=assets --exclude=apps/web/dist-native \
  --exclude=.DS_Store --exclude=.claude \
  ./ "${HOST}:${DEST}"

echo "→ rebuild containers"
ssh "${HOST}" "cd /opt/lifepress && docker compose up -d --build"

echo "✓ deployed — https://lifepress.me"
