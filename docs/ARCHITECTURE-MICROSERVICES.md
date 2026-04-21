# Architecture microservices WelHome (étape 1)

Ce document fixe la **vision d’ensemble** et les **contrats** entre clients, passerelle et services. Les **bases PostgreSQL** (étape 2) sont détaillées séparément.

Le code des microservices, la passerelle Nginx et le fichier `docker-compose.yml` des bases / gateway sont regroupés sous **`welhome-backend/`**. À la racine du dépôt, `docker-compose.yml` est un **lien symbolique** vers `welhome-backend/docker-compose.yml` pour garder la commande habituelle `docker compose up -d`.

## Vue logique

```mermaid
flowchart LR
  subgraph clients
    Browser[Navigateur]
    Next[welhome-frontend Next.js]
  end
  subgraph docker["Docker (réseau welhome_net)"]
    GW[Passerelle Nginx :8888]
  end
  subgraph host["Machine hôte"]
    A[auth-service :8085]
    J[job-service :8000]
    L[logement-service :8082]
    S[sante-service :8083]
  end
  Browser --> Next
  Next -->|"rewrites /api/*"| GW
  GW -->|"host.docker.internal"| A
  GW --> J
  GW --> L
  GW --> S
```

- **Un seul point d’entrée API** pour le front : la **passerelle** (`WELHOME_GATEWAY_URL`, ex. `http://127.0.0.1:8888`).
- Les **microservices** écoutent sur l’**hôte** aux ports ci-dessous (pas dans Docker, sauf la gateway et les DB).

## Registre des services

| Service | Runtime | Port hôte | Préfixe API | Santé |
|---------|---------|-----------|-------------|--------|
| auth-service | Spring Boot | **8085** | `/api/auth` | `/actuator/health` |
| job-service | Symfony (PHP) | **8000** | `/api/jobs` | `/api/health` |
| logement-service | Spring Boot | **8082** | `/api/logement` | `/api/health` |
| sante-service | .NET 8 | **8083** | `/api/sante` | `/api/health` |

Source de vérité versionnée : `config/welhome-services.json`.

## Passerelle Nginx

- Fichier : `welhome-backend/gateway/nginx.conf`.
- Préfixes `location` alignés sur les chemins réels des applications (pas de réécriture d’URL côté Nginx : l’URI `/api/jobs/...` est transmise telle quelle au backend).
- Les health checks agrégés : `/api/health/auth`, `/api/health/job`, `/api/health/logement`, `/api/health/sante`.

## Authentification partagée (JWT)

- Tous les services protégés valident le **même** secret : variable d’environnement **`JWT_SECRET`** (voir `.env` racine, copié depuis `.env.example`).
- Le **auth-service** émet les tokens ; **job**, **logement**, **sante** vérifient la signature (pas d’appel synchrone à auth à chaque requête).

## Frontend

- Appels HTTP vers **`/api/...`** sur l’origine du site Next.js.
- **`welhome-frontend/next.config.mjs`** : `rewrites` → `WELHOME_GATEWAY_URL` pour éviter le CORS navigateur en développement.

## Démarrage local cohérent

1. `.env` à la racine avec `JWT_SECRET` et ports DB si besoin.
2. `docker compose up -d` (bases + **gateway**).
3. `make run-local` ou `./scripts/run-all-local.sh` (les 4 services sur l’hôte).
4. Vérification : `./scripts/verify-architecture.sh` (optionnel).

## Principes respectés

- **Couplage faible** : pas d’appels base-à-base entre services ; chaque service possède sa propre base (détails étape 2).
- **Passerelle unique** pour les clients HTTP.
- **Contrat JWT** unique pour l’identité transverse.

## Étape suivante

- **Étape 2 (bases)** : voir `docs/ARCHITECTURE-BASES-DONNEES.md`, `config/welhome-databases.json` et `sql/recommended/`.
