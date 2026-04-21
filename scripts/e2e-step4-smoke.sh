#!/usr/bin/env bash
# Validation étape 4 WelHome : JWT auth-service → accès aux API protégées job / logement / santé.
# Prérequis : bases PostgreSQL (docker compose up -d), puis les 4 services sur l’hôte
# avec le même JWT_SECRET qu’en dev.
#
# Usage :
#   ./scripts/e2e-step4-smoke.sh
#   WELHOME_BASE_URL=http://127.0.0.1:8888 ./scripts/e2e-step4-smoke.sh
#   WELHOME_AUTH_URL=... WELHOME_JOB_URL=... ./scripts/e2e-step4-smoke.sh
#
set -euo pipefail

if [[ -n "${WELHOME_BASE_URL:-}" ]]; then
  AUTH_URL="${WELHOME_AUTH_URL:-$WELHOME_BASE_URL}"
  JOB_URL="${WELHOME_JOB_URL:-$WELHOME_BASE_URL}"
  LOGEMENT_URL="${WELHOME_LOGEMENT_URL:-$WELHOME_BASE_URL}"
  SANTE_URL="${WELHOME_SANTE_URL:-$WELHOME_BASE_URL}"
else
  AUTH_URL="${WELHOME_AUTH_URL:-http://127.0.0.1:8085}"
  JOB_URL="${WELHOME_JOB_URL:-http://127.0.0.1:8000}"
  LOGEMENT_URL="${WELHOME_LOGEMENT_URL:-http://127.0.0.1:8082}"
  SANTE_URL="${WELHOME_SANTE_URL:-http://127.0.0.1:8083}"
fi

die() { echo "❌ $*" >&2; exit 1; }
ok() { echo "✓ $*"; }

command -v curl >/dev/null || die "curl requis"
command -v jq >/dev/null || die "jq requis (apt install jq / brew install jq)"

EMAIL="e2e-$(date +%s)@welhome.local"
PASSWORD='E2eSmokeTest_Passw0rd!'
TMP_REG=$(mktemp)
trap 'rm -f "$TMP_REG" /tmp/welhome_e2e_body.json 2>/dev/null' EXIT

echo "=== WelHome — smoke étape 4 (JWT partagé) ==="
echo "Auth: $AUTH_URL | Job: $JOB_URL | Logement: $LOGEMENT_URL | Santé: $SANTE_URL"
echo ""

# Vérification rapide : auth joignable (évite un 502 Nginx peu parlant si rien n’écoute sur l’hôte)
if [[ -n "${WELHOME_BASE_URL:-}" ]]; then
  AUTH_HEALTH_URL="${WELHOME_BASE_URL}/api/health/auth"
else
  AUTH_HEALTH_URL="${AUTH_URL}/actuator/health"
fi
echo "-> Sante auth (${AUTH_HEALTH_URL})..."
AUTH_HEALTH_CODE=$(curl -sS -o /dev/null -w '%{http_code}' "$AUTH_HEALTH_URL" 2>/dev/null || echo "000")
if [[ "$AUTH_HEALTH_CODE" != "200" ]]; then
  echo "❌ L’auth-service ne répond pas (HTTP $AUTH_HEALTH_CODE)." >&2
  echo "   Démarrez auth-service sur le port 8085 (hôte), avec PostgreSQL et JWT_SECRET dans le .env racine." >&2
  if [[ -n "${WELHOME_BASE_URL:-}" ]]; then
    echo "   Avec la passerelle, un 502 indique en général : rien n’écoute sur 127.0.0.1:8085 côté hôte." >&2
  fi
  exit 1
fi
ok "auth joignable"

echo "→ Inscription..."
HTTP_CODE=$(curl -sS -o "$TMP_REG" -w '%{http_code}' -X POST "$AUTH_URL/api/auth/register" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
if [[ "$HTTP_CODE" != "201" ]]; then
  echo "❌ register HTTP $HTTP_CODE" >&2
  if [[ "$HTTP_CODE" == "502" ]] && [[ -n "${WELHOME_BASE_URL:-}" ]]; then
    echo "   502 via la passerelle : vérifiez que auth-service tourne sur l’hôte (port 8085)." >&2
  fi
  cat "$TMP_REG" >&2
  exit 1
fi

TOKEN=$(jq -er '.accessToken' <"$TMP_REG") || die "pas de accessToken dans la réponse register"

ok "Token JWT obtenu (register)"

check_get() {
  local name="$1"
  local url="$2"
  local code
  code=$(curl -sS -o /tmp/welhome_e2e_body.json -w '%{http_code}' "$url" \
    -H "Authorization: Bearer $TOKEN" -H 'Accept: application/json')
  [[ "$code" == "200" ]] || die "$name → HTTP $code : $(cat /tmp/welhome_e2e_body.json)"
  ok "$name (HTTP 200)"
}

check_get "GET /api/jobs (job-service)" "$JOB_URL/api/jobs"
check_get "GET /api/logement/ressources" "$LOGEMENT_URL/api/logement/ressources"
check_get "GET /api/sante/ressources" "$SANTE_URL/api/sante/ressources"

echo ""
echo "=== Étape 4 validée : le même Bearer JWT autorise les trois domaines métier. ==="
exit 0
