#!/bin/bash
# ============================================================
#  Navexa WMS — Health Check & Auto-Restart
#  Runs every 5 minutes via cron. Restarts unhealthy services.
# ============================================================
set -uo pipefail

PROJECT_DIR="/home/deploy/inventory-eha"
LOG_FILE="${PROJECT_DIR}/health-check.log"
TELEGRAM_BOT_TOKEN=$(grep TELEGRAM_BOT_TOKEN "${PROJECT_DIR}/.env" 2>/dev/null | cut -d= -f2)
TELEGRAM_CHAT_ID=""  # Set this to receive alerts

send_alert() {
  local msg="$1"
  echo "[$(date)] ALERT: ${msg}" >> "${LOG_FILE}"
  # Send Telegram alert if configured
  if [ -n "${TELEGRAM_BOT_TOKEN}" ] && [ -n "${TELEGRAM_CHAT_ID}" ]; then
    curl -sf -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
      -d chat_id="${TELEGRAM_CHAT_ID}" \
      -d text="⚠️ Navexa WMS Alert: ${msg}" \
      -d parse_mode="HTML" > /dev/null 2>&1
  fi
}

check_container() {
  local name="$1"
  local status
  status=$(docker inspect --format='{{.State.Health.Status}}' "${name}" 2>/dev/null || echo "not_found")

  case "${status}" in
    healthy)
      return 0
      ;;
    unhealthy|not_found)
      echo "[$(date)] ${name}: ${status} — restarting..." >> "${LOG_FILE}"
      cd "${PROJECT_DIR}" && docker compose restart "${name##navexa-wms-}" 2>/dev/null
      send_alert "${name} was ${status}, auto-restarted"
      return 1
      ;;
    starting)
      return 0
      ;;
  esac
}

check_url() {
  local name="$1"
  local url="$2"
  if ! curl -sf --max-time 10 "${url}" > /dev/null 2>&1; then
    send_alert "${name} endpoint unreachable: ${url}"
    return 1
  fi
}

# Check all containers
check_container "navexa-wms-db"
check_container "navexa-wms-backend"
check_container "navexa-wms-ml"

# Check HTTP endpoints
check_url "Frontend" "https://iventory.ehastore.group"
check_url "Backend Health" "http://localhost:3000/health"

# Trim log (keep last 500 lines)
if [ -f "${LOG_FILE}" ]; then
  tail -500 "${LOG_FILE}" > "${LOG_FILE}.tmp" && mv "${LOG_FILE}.tmp" "${LOG_FILE}"
fi
