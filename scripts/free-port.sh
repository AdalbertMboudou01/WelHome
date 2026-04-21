#!/usr/bin/env bash
# Libère un port TCP (processus en LISTEN). Usage : ./scripts/free-port.sh 8083
set -euo pipefail

PORT="${1:?Usage: $0 PORT   (ex. $0 8083)}"

if command -v lsof >/dev/null 2>&1; then
  PIDS=$(lsof -t -i ":${PORT}" -sTCP:LISTEN 2>/dev/null || true)
  if [[ -z "${PIDS:-}" ]]; then
    echo "Aucun processus en écoute sur le port $PORT."
    exit 0
  fi
  echo "Arrêt des PID sur le port $PORT : $PIDS"
  kill -TERM $PIDS 2>/dev/null || true
  sleep 1
  PIDS2=$(lsof -t -i ":${PORT}" -sTCP:LISTEN 2>/dev/null || true)
  if [[ -n "${PIDS2:-}" ]]; then
    echo "Forçage (SIGKILL) : $PIDS2"
    kill -KILL $PIDS2 2>/dev/null || true
  fi
  echo "Port $PORT libéré."
  exit 0
fi

if command -v fuser >/dev/null 2>&1; then
  echo "Utilisation de fuser sur le port $PORT..."
  fuser -k "${PORT}/tcp" 2>/dev/null || echo "Rien à tuer ou besoin de droits (essayez avec sudo)."
  exit 0
fi

echo "Installez lsof ou fuser (ex: sudo apt install lsof)." >&2
exit 1
