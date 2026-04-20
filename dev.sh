#!/usr/bin/env bash
# SawaariFy — Local development startup
# Usage: bash dev.sh
# Starts: NestJS backend (background) + Expo iOS dev server (foreground)

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo -e "${CYAN}  ___  __   _      __   __   ____  ____  ____ ${NC}"
echo -e "${CYAN} / __)(  ) ( \\/ ) /  \\ (  ) / ___)(  _ \\(  __)${NC}"
echo -e "${CYAN}( (__ )(  / \\/ / (  O )  )( \\___ \\ )   / ) _) ${NC}"
echo -e "${CYAN} \\___)(__) (_)   \\__/ (__) (____/(__\\_)(____)${NC}"
echo ""
echo -e "  ${YELLOW}Apne shehar ki sawari, apni ungliyon pe${NC}"
echo ""

# ── Backend ──────────────────────────────────────────────────────────────────

BACKEND_DIR="$ROOT/backend"

if [ -f "$BACKEND_DIR/package.json" ]; then
  echo -e "${CYAN}[1/2]${NC} Starting NestJS backend..."
  cd "$BACKEND_DIR"
  pnpm dev > /tmp/sawaarifly-backend.log 2>&1 &
  BACKEND_PID=$!
  echo -e "     ${GREEN}✓ Backend started${NC} (PID $BACKEND_PID, port 3000)"
  echo -e "     Logs: tail -f /tmp/sawaarifly-backend.log"
else
  echo -e "     ${YELLOW}⚠ backend/package.json not found — skipping backend${NC}"
fi

echo ""

# ── Mobile (Expo Go) ─────────────────────────────────────────────────────────

MOBILE_DIR="$ROOT/apps/mobile"

echo -e "${CYAN}[2/2]${NC} Starting Expo dev server (Expo Go)..."
echo ""
echo -e "     ${GREEN}Once Metro starts:${NC}"
echo -e "     • Scan the QR code with your iPhone camera"
echo -e "     • Make sure iPhone and Mac are on the same Wi-Fi"
echo -e "     • Press ${CYAN}r${NC} to reload"
echo -e "     • Press ${CYAN}j${NC} to open debugger"
echo ""
echo -e "     ${YELLOW}──────────────────────────────────────────────${NC}"
echo ""

# Add pnpm to PATH in case it's not there (common on macOS after install)
export PATH="$HOME/Library/pnpm:$PATH"

cd "$MOBILE_DIR"
pnpm expo start
