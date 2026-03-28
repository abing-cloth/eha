#!/bin/bash
# ============================================================
#  Navexa WMS — Database Restore from Backup
#  Usage: ./restore-db.sh [backup_file.sql.gz]
#  Without argument: lists available backups to choose from
# ============================================================
set -euo pipefail

PROJECT_DIR="/home/deploy/inventory-eha"
BACKUP_DIR="${PROJECT_DIR}/backups"
CONTAINER="navexa-wms-db"
DB_NAME="navexa_wms"
DB_USER="postgres"

# If no argument, list available backups
if [ $# -eq 0 ]; then
  echo "========================================="
  echo "  Available Backups"
  echo "========================================="
  echo ""
  echo "--- Daily ---"
  ls -lh "${BACKUP_DIR}/daily/"*.sql.gz 2>/dev/null || echo "  (none)"
  echo ""
  echo "--- Weekly ---"
  ls -lh "${BACKUP_DIR}/weekly/"*.sql.gz 2>/dev/null || echo "  (none)"
  echo ""
  echo "Usage: $0 <path_to_backup.sql.gz>"
  exit 0
fi

BACKUP_FILE="$1"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "ERROR: File not found: ${BACKUP_FILE}"
  exit 1
fi

# Safety confirmation
echo "========================================="
echo "  WARNING: DATABASE RESTORE"
echo "========================================="
echo ""
echo "  File: ${BACKUP_FILE}"
echo "  Size: $(du -h "${BACKUP_FILE}" | cut -f1)"
echo "  DB:   ${DB_NAME}"
echo ""
echo "  This will REPLACE all current data!"
echo ""
read -p "  Type 'RESTORE' to confirm: " CONFIRM

if [ "${CONFIRM}" != "RESTORE" ]; then
  echo "Cancelled."
  exit 0
fi

# Create a safety backup before restoring
echo ""
echo "[$(date)] Creating safety backup before restore..."
SAFETY_FILE="${BACKUP_DIR}/daily/${DB_NAME}_pre-restore_$(date +%Y-%m-%d_%H%M).sql.gz"
docker exec "${CONTAINER}" pg_dump -U "${DB_USER}" -d "${DB_NAME}" --no-owner --no-acl | gzip > "${SAFETY_FILE}"
echo "[$(date)] Safety backup: ${SAFETY_FILE}"

# Stop backend to prevent writes during restore
echo "[$(date)] Stopping backend..."
cd "${PROJECT_DIR}"
docker compose stop backend ml-service 2>/dev/null || true

# Restore
echo "[$(date)] Restoring database..."
gunzip -c "${BACKUP_FILE}" | docker exec -i "${CONTAINER}" psql -U "${DB_USER}" -d "${DB_NAME}" --single-transaction -q

echo "[$(date)] Restarting services..."
docker compose up -d backend ml-service

echo ""
echo "========================================="
echo "  Restore complete!"
echo "  Safety backup: ${SAFETY_FILE}"
echo "========================================="
