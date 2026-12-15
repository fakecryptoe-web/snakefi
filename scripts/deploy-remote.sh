#!/usr/bin/env bash
# Sync build to /opt/chervi on the game VPS and restart pm2.
# Usage: SSHPASS='...' ./scripts/deploy-remote.sh root@193.5.250.131
set -euo pipefail
HOST="${1:?host user@ip}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
npm run build
rsync -az --delete \
  --exclude node_modules \
  --exclude .git \
  -e "ssh -o StrictHostKeyChecking=no" \
  ./ "${HOST}:/opt/chervi/"
ssh -o StrictHostKeyChecking=no "$HOST" 'cd /opt/chervi && pm2 restart chervi || (pm2 start npm --name chervi -- start && pm2 save)'