#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-remote}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_DIR="backups"
OUT_FILE="${OUT_DIR}/nywish-${MODE}-${STAMP}.sql"

mkdir -p "${OUT_DIR}"

if [ "${MODE}" = "local" ]; then
  npx wrangler d1 export nywish-db --local --output="${OUT_FILE}"
elif [ "${MODE}" = "remote" ]; then
  npx wrangler d1 export nywish-db --remote --output="${OUT_FILE}"
else
  echo "Usage: ./scripts/export-db.sh [local|remote]" >&2
  exit 1
fi

echo "Exported database backup to ${OUT_FILE}"
