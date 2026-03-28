#!/bin/bash
set -e

echo "========================================="
echo "  Navexa WMS - Deploy / Sync"
echo "========================================="

# Pull latest code
echo ""
echo "[1/4] Pulling latest code..."
git pull origin main

# Check .env exists
if [ ! -f .env ]; then
  echo ""
  echo "[!] File .env belum ada. Membuat dari template..."
  cp .env.example .env
  echo "    PENTING: Edit .env dan ganti password sebelum lanjut!"
  echo "    nano .env"
  exit 1
fi

# Rebuild and restart containers
echo ""
echo "[2/4] Rebuilding containers..."
docker compose down
docker compose up -d --build

# Wait for health checks
echo ""
echo "[3/4] Menunggu services ready..."
sleep 10

# Verify services
echo ""
echo "[4/4] Verifikasi services..."
echo ""

check_service() {
  local name=$1
  local url=$2
  if curl -sf "$url" > /dev/null 2>&1; then
    echo "  ✓ $name — OK"
  else
    echo "  ✗ $name — GAGAL"
  fi
}

check_service "Frontend"  "http://localhost:${APP_PORT:-3000}"
check_service "Backend"   "http://localhost:${APP_PORT:-3000}/api/products?limit=1"
check_service "Stats"     "http://localhost:${APP_PORT:-3000}/api/sales/stats/summary"

echo ""
echo "========================================="
echo "  Deploy selesai!"
echo "  Dashboard: http://$(hostname -I 2>/dev/null | awk '{print $1}' || echo 'localhost'):${APP_PORT:-3000}"
echo "========================================="
