#!/usr/bin/env bash
# Vérifie que la passerelle et les health checks des 4 microservices répondent.
# Usage : ./scripts/verify-architecture.sh
# Variable : WELHOME_BASE_URL (défaut http://127.0.0.1:8888)
set -euo pipefail

BASE="${WELHOME_BASE_URL:-http://127.0.0.1:8888}"
BASE="${BASE%/}"

echo "WelHome — vérification architecture (passerelle + health)"
echo "Base URL : $BASE"
echo ""

fail=0
check() {
  local name="$1"
  local url="$2"
  local code
  code=$(curl -s -o /dev/null -w "%{http_code}" "$url" || echo "000")
  if [[ "$code" =~ ^2 ]]; then
    echo "  OK  $name → HTTP $code"
  else
    echo "  KO  $name → HTTP $code ($url)" >&2
    fail=1
  fi
}

check "Racine passerelle" "$BASE/"
check "Health auth" "$BASE/api/health/auth"
check "Health job" "$BASE/api/health/job"
check "Health logement" "$BASE/api/health/logement"
check "Health sante" "$BASE/api/health/sante"

echo ""
if [[ "$fail" -eq 0 ]]; then
  echo "Tous les endpoints de santé via la passerelle ont répondu 2xx."
  exit 0
fi
echo "Au moins un endpoint a échoué — démarrez Docker (gateway) et les 4 services sur l’hôte (make run-local)."
exit 1
