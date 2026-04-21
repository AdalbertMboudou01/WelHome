#!/usr/bin/env bash
# Démarre PostgreSQL + passerelle (Docker), puis les 4 microservices sur l’hôte.
# Prérequis : Java 17+, Maven, PHP 8.2+, Composer (vendor/), .NET 8, fichier .env racine avec JWT_SECRET.
#
# Usage : ./scripts/run-all-local.sh
# Arrêt : ./scripts/stop-all-local.sh
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
mkdir -p "$ROOT/logs"

if [[ -f "$ROOT/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT/.env"
  set +a
fi

echo "=== WelHome — démarrage local ==="

BACKEND="$ROOT/welhome-backend"
# Utiliser le compose dans welhome-backend/ (pas un lien à la racine) : sinon le répertoire
# projet devient la racine du dépôt et ./gateway/nginx.conf pointe vers WelHome/gateway/ —
# Docker peut y créer un dossier nginx.conf à la place du fichier (montage impossible).
COMPOSE_BACKEND="$BACKEND/docker-compose.yml"
if command -v docker >/dev/null 2>&1 && [[ -f "$COMPOSE_BACKEND" ]]; then
  echo "-> Docker Compose (bases + passerelle)..."
  docker compose -f "$COMPOSE_BACKEND" up -d db_auth db_job db_logement db_sante gateway
else
  echo "(!) Docker absent : démarrez les PostgreSQL vous-même (ports 15432–15435)."
fi

# Port PostgreSQL « job » (aligné sur WELHOME_DB_JOB_PORT / docker-compose)
JOB_DB_PORT="${WELHOME_DB_JOB_PORT:-15433}"
echo "-> Attente PostgreSQL job (port ${JOB_DB_PORT})..."
for _ in $(seq 1 45); do
  if bash -c "echo >/dev/tcp/127.0.0.1/${JOB_DB_PORT}" 2>/dev/null; then
    echo "   PostgreSQL job joignable."
    break
  fi
  sleep 1
done

echo "-> Migrations Doctrine (job-service → table job_offer)..."
(cd "$BACKEND/job-service" && php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration) || {
  echo "(!) Échec des migrations job-service. Vérifiez DATABASE_URL dans welhome-backend/job-service/.env et que la base tourne." >&2
  exit 1
}

wait_port() {
  local port="$1"
  local name="$2"
  local i
  for i in $(seq 1 90); do
    if bash -c "echo >/dev/tcp/127.0.0.1/${port}" 2>/dev/null; then
      echo "   ${name} (port ${port}) OK"
      return 0
    fi
    sleep 1
  done
  echo "(!) Timeout en attendant ${name} sur le port ${port}" >&2
  return 1
}

start_bg() {
  local name="$1"
  shift
  nohup bash -c "$*" >>"$ROOT/logs/${name}.log" 2>&1 &
  echo $! >"$ROOT/logs/${name}.pid"
  echo "-> ${name} démarré (PID $(cat "$ROOT/logs/${name}.pid"), logs/${name}.log)"
}

echo "-> Microservices (Maven / PHP / dotnet)..."
start_bg auth "cd \"$BACKEND/auth-service\" && exec mvn -DskipTests spring-boot:run"
start_bg logement "cd \"$BACKEND/logement-service\" && exec mvn -DskipTests spring-boot:run"
# Serveur PHP intégré Symfony (router = public/index.php)
# 0.0.0.0 : joignable depuis la passerelle Nginx (Docker) via host.docker.internal
start_bg job "cd \"$BACKEND/job-service\" && exec php -S 0.0.0.0:8000 -t public public/index.php"
# Development : Swagger activé ; sans ça --no-launch-profile bascule en Production.
start_bg sante "cd \"$BACKEND/sante-service\" && export ASPNETCORE_ENVIRONMENT=Development ASPNETCORE_URLS=http://0.0.0.0:8083 && exec dotnet run --project sante-service.csproj --no-launch-profile"

echo ""
echo "Attente des ports (cela peut prendre 1–2 minutes au premier lancement Maven)..."
wait_port 8085 "auth-service" || true
wait_port 8000 "job-service" || true
wait_port 8082 "logement-service" || true
wait_port 8083 "sante-service" || true

echo ""
echo "=== Prêt (ou presque — Maven peut encore initialiser). ==="
echo "    Logs : $ROOT/logs/*.log"
echo "    Arrêt : $ROOT/scripts/stop-all-local.sh"
echo "    Archi : $ROOT/docs/ARCHITECTURE-MICROSERVICES.md — registre : $ROOT/config/welhome-services.json"
echo "    Vérif : make verify-arch  (ou WELHOME_BASE_URL=http://127.0.0.1:8888 $ROOT/scripts/verify-architecture.sh)"
echo "    Smoke : WELHOME_BASE_URL=http://127.0.0.1:8888 $ROOT/scripts/e2e-step4-smoke.sh"
exit 0
