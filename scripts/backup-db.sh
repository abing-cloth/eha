#!/bin/bash
# ============================================================
#  Navexa WMS — Automated Database Backup
#  Runs daily via cron. Keeps 7 daily + 4 weekly backups.
# ============================================================
set -euo pipefail

PROJECT_DIR="/home/deploy/inventory-eha"
BACKUP_DIR="${PROJECT_DIR}/backups"
CONTAINER="navexa-wms-db"
DB_NAME="navexa_wms"
DB_USER="postgres"
DATE=$(date +%Y-%m-%d_%H%M)
DAY_OF_WEEK=$(date +%u)  # 1=Monday, 7=Sunday

# Ensure backup dir exists
mkdir -p "${BACKUP_DIR}/daily" "${BACKUP_DIR}/weekly"

echo "[$(date)] Starting backup..."

# Check container is running
if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER}$"; then
  echo "[$(date)] ERROR: Container ${CONTAINER} is not running!"
  exit 1
fi

# Daily backup (pg_dump with custom format for efficient restore)
DAILY_FILE="${BACKUP_DIR}/daily/${DB_NAME}_${DATE}.sql.gz"
docker exec "${CONTAINER}" pg_dump -U "${DB_USER}" -d "${DB_NAME}" --no-owner --no-acl | gzip > "${DAILY_FILE}"

FILESIZE=$(du -h "${DAILY_FILE}" | cut -f1)
echo "[$(date)] Daily backup created: ${DAILY_FILE} (${FILESIZE})"

# Weekly backup on Sunday
if [ "${DAY_OF_WEEK}" -eq 7 ]; then
  WEEKLY_FILE="${BACKUP_DIR}/weekly/${DB_NAME}_week_${DATE}.sql.gz"
  cp "${DAILY_FILE}" "${WEEKLY_FILE}"
  echo "[$(date)] Weekly backup created: ${WEEKLY_FILE}"
fi

# Retention: keep 7 daily, 4 weekly
echo "[$(date)] Cleaning old backups..."
find "${BACKUP_DIR}/daily" -name "*.sql.gz" -mtime +7 -delete 2>/dev/null
find "${BACKUP_DIR}/weekly" -name "*.sql.gz" -mtime +30 -delete 2>/dev/null

# Count remaining backups
DAILY_COUNT=$(find "${BACKUP_DIR}/daily" -name "*.sql.gz" | wc -l)
WEEKLY_COUNT=$(find "${BACKUP_DIR}/weekly" -name "*.sql.gz" | wc -l)
echo "[$(date)] Backup complete. Daily: ${DAILY_COUNT}, Weekly: ${WEEKLY_COUNT}"
