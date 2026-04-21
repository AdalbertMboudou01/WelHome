#!/usr/bin/env bash
# Arrête les processus lancés par run-all-local.sh (via logs/*.pid).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ ! -d "$ROOT/logs" ]]; then
  echo "Aucun répertoire logs/ — rien à arrêter."
  exit 0
fi

for pidfile in "$ROOT/logs"/*.pid; do
  [[ -e "$pidfile" ]] || continue
  name=$(basename "$pidfile" .pid)
  pid=$(cat "$pidfile" 2>/dev/null || echo "")
  if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
    echo "Arrêt $name (PID $pid)..."
    kill -TERM "$pid" 2>/dev/null || true
    sleep 1
    if kill -0 "$pid" 2>/dev/null; then
      kill -KILL "$pid" 2>/dev/null || true
    fi
  fi
  rm -f "$pidfile"
done

echo "Terminé. (Les conteneurs Docker : docker compose down — optionnel)"
exit 0
