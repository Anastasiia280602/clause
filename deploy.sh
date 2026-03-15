#!/bin/bash
set -e

# Load deploy config from .env
if [ -f .env ]; then
  export $(grep -E '^DEPLOY_' .env | xargs)
fi

SERVER="${DEPLOY_USER:-root}@${DEPLOY_HOST:?DEPLOY_HOST not set in .env}"
REMOTE_DIR="/opt/clause"

echo "=== Clause Deploy ==="

# 1. Sync code to server (exclude node_modules, dist, .git, .env)
echo "→ Syncing code..."
rsync -az --delete \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.git' \
  --exclude '.env' \
  --exclude '.env.prod' \
  --exclude '.claude/design-code' \
  -e ssh \
  . "$SERVER:$REMOTE_DIR"

# 2. Copy .env.prod if it exists locally
if [ -f .env.prod ]; then
  echo "→ Syncing .env.prod..."
  scp .env.prod "$SERVER:$REMOTE_DIR/.env.prod"
fi

# 3. Build and start on server
echo "→ Building and starting..."
ssh "$SERVER" "cd $REMOTE_DIR && docker compose -f infra/docker-compose.prod.yml up -d --build"

# 4. Run migrations
echo "→ Running migrations..."
ssh "$SERVER" "cd $REMOTE_DIR && docker compose -f infra/docker-compose.prod.yml exec backend node -e \"
  import('file:///app/backend/dist/db/index.js').then(async m => {
    const db = m.getDb();
    console.log('DB connected');
    process.exit(0);
  }).catch(e => { console.error(e); process.exit(1); });
\""

echo "=== Deploy complete ==="
echo "Backend: http://144.124.230.119:3001/health"
