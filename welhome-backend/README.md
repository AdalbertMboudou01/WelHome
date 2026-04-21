# WelHome — backend

Ce dossier regroupe tout le **code serveur** du monorepo :

| Élément | Rôle |
|---------|------|
| `auth-service/` | API d’authentification (Spring Boot) |
| `job-service/` | Offres emploi (Symfony / PHP) |
| `logement-service/` | Ressources logement (Spring Boot) |
| `sante-service/` | Ressources santé (.NET) |
| `gateway/` | Configuration **Nginx** de la passerelle HTTP |
| `docker-compose.yml` | Quatre bases PostgreSQL + conteneur **gateway** |

À la **racine** du dépôt WelHome, le fichier `docker-compose.yml` est un **lien symbolique** vers `welhome-backend/docker-compose.yml`, pour que `docker compose up -d` reste utilisable depuis la racine (avec le `.env` racine).

Commandes utiles depuis la racine du dépôt : `make test`, `make migrate-job`, `make run-local`, `./scripts/run-all-local.sh`.
