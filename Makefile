# WelHome — lancer tous les tests des microservices (sans Docker requis pour les tests unitaires / intégration locale).
.PHONY: help test run-local verify-arch stop-local free-port migrate-job test-auth test-logement test-job test-sante

help:
	@echo "Cibles :"
	@echo "  make run-local     — Docker (DB + gateway) + migrations job + les 4 services sur l’hôte"
	@echo "  make verify-arch   — vérifier passerelle + /api/health/* (WELHOME_BASE_URL)"
	@echo "  (doc) docs/ARCHITECTURE-BASES-DONNEES.md — les 4 bases + sql/recommended/"
	@echo "  make stop-local    — arrêter les processus démarrés par run-local"
	@echo "  make free-port PORT=8083 — libérer un port (ex. sante-service déjà lancé)"
	@echo "  make migrate-job   — migrations Doctrine (welhome-backend/job-service)"
	@echo "  make test          — tous les tests (auth, logement, job, santé)"
	@echo "  make test-auth     — auth-service (Maven)"
	@echo "  make test-logement — logement-service (Maven)"
	@echo "  make test-job      — job-service (PHPUnit)"
	@echo "  make test-sante    — sante-service (dotnet test)"

run-local:
	@chmod +x scripts/run-all-local.sh scripts/stop-all-local.sh 2>/dev/null; ./scripts/run-all-local.sh

verify-arch:
	@chmod +x scripts/verify-architecture.sh 2>/dev/null; ./scripts/verify-architecture.sh

stop-local:
	@chmod +x scripts/stop-all-local.sh 2>/dev/null; ./scripts/stop-all-local.sh

free-port:
	@test -n "$(PORT)" || (echo "Usage: make free-port PORT=8083" >&2; exit 1)
	@chmod +x scripts/free-port.sh 2>/dev/null; ./scripts/free-port.sh "$(PORT)"

migrate-job:
	cd welhome-backend/job-service && php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

test: test-auth test-logement test-job test-sante

test-auth:
	cd welhome-backend/auth-service && mvn test

test-logement:
	cd welhome-backend/logement-service && mvn test

test-job:
	cd welhome-backend/job-service && ./vendor/bin/phpunit

test-sante:
	dotnet test welhome-backend/sante-service/SanteService.Tests/SanteService.Tests.csproj
