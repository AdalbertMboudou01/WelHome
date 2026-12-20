# WelHome

WelHome accompagne les étudiants qui s'installent en France, dont les étudiants internationaux : logement, emploi, santé et démarches, avec des informations vérifiées sur les sites officiels.

Ce qui a changé à chaque sprint : voir [CHANGELOG.md](CHANGELOG.md).

> ⚠️ **Sprint 2** : `job-service`, `logement-service` et `sante-service` seront supprimés (un seul service de comptes restera). Ils ne sont pas documentés ici au-delà de ce qu'il faut pour la démo et les tests.

## Prérequis

- **Docker Desktop** (ou Docker Engine avec `docker compose`).
- **Node.js 22** et **npm** (pas pnpm) pour le frontend et les tests de bout en bout.
- Java, Maven et .NET ne sont **pas** nécessaires : les tests auth et santé tournent dans des conteneurs jetables (voir plus bas).

## Démarrer la démo locale

La démo lance le site, le service des comptes (auth), le service santé et leurs deux bases, tout en conteneurs. Depuis la racine du dépôt :

```sh
docker compose -f welhome-backend/docker-compose.demo.yml up -d --build --wait
```

Le premier démarrage prend quelques minutes (construction des images). Ensuite :

| Service | Adresse | Vérification |
|---|---|---|
| Site WelHome | http://127.0.0.1:13000 | ouvrir la page, ou `curl http://127.0.0.1:13000/login` → 200 |
| Comptes (auth) | http://127.0.0.1:18085 | `curl http://127.0.0.1:18085/actuator/health` → `{"status":"UP"}` |
| Santé | http://127.0.0.1:18083 | `curl http://127.0.0.1:18083/api/health` → `{"status":"UP","service":"sante-service"}` |

Tout n'écoute que sur votre machine (`127.0.0.1`). Les bases ne sont pas accessibles de l'extérieur.

**Sous Windows**, si la construction échoue (« failed to execute bake » ou « additional privileges requested ») : placez-vous dans le dossier en respectant exactement ses majuscules (par exemple `MyProjects` et non `Myprojects`), puis relancez.

### Secrets

Au premier démarrage, la démo crée `welhome-backend/.demo/.env` avec deux secrets générés au hasard : `DEMO_DB_PASSWORD` et `JWT_SECRET`. Ce fichier est ignoré par Git : ne le commitez pas, ne le copiez pas dans un message.
Ne le supprimez pas seul : les bases gardent le mot de passe reçu à leur création.

### Offres d'emploi (facultatif)

Sans clé France Travail, la page Emploi affiche « Offres indisponibles ». Pour de vraies offres, définissez ces deux variables avant de démarrer (valeurs d'exemple) :

```sh
export FRANCE_TRAVAIL_CLIENT_ID=PAR_exemple_identifiant
export FRANCE_TRAVAIL_CLIENT_SECRET=exemple-secret-a-remplacer
docker compose -f welhome-backend/docker-compose.demo.yml up -d --build --wait
```

(Non essayé : aucune clé France Travail n'est encore disponible.)

### Changer les ports

Si un port est déjà pris, choisissez-en un autre :

| Variable | Par défaut |
|---|---|
| `WELHOME_DEMO_FRONTEND_PORT` | 13000 |
| `WELHOME_DEMO_AUTH_PORT` | 18085 |
| `WELHOME_DEMO_SANTE_PORT` | 18083 |

Exemple : une seconde démo, séparée de la première (`-p` lui donne son propre nom, ses conteneurs et ses données) :

```sh
WELHOME_DEMO_FRONTEND_PORT=23000 WELHOME_DEMO_AUTH_PORT=28085 WELHOME_DEMO_SANTE_PORT=28083 \
  docker compose -p welhome-demo-2 -f welhome-backend/docker-compose.demo.yml up -d --build --wait
```

### Arrêter

```sh
# Arrêter en gardant les comptes créés
docker compose -f welhome-backend/docker-compose.demo.yml down
```

Pour repartir de zéro (efface tous les comptes de la démo) : ajoutez `-v` à la commande `down`, puis supprimez le dossier `welhome-backend/.demo/`. (Non essayé : supprime des données.)

## Lancer les tests

Toutes les commandes partent de la racine du dépôt.

### Frontend (Vitest)

```sh
cd welhome-frontend
npm ci
npm test            # 188 tests
npm run lint        # 0 erreur (6 avertissements connus, code shadcn d'origine)
npm run typecheck
npm run build
```

### Comptes (auth, Maven) et santé (.NET)

Dans un conteneur jetable, sans rien installer. Linux, macOS ou WSL :

```sh
docker run --rm -v "$(pwd)/welhome-backend/auth-service:/w" -w /w \
  maven:3.9-eclipse-temurin-17 mvn -B test                                    # 20 tests

docker run --rm -v "$(pwd)/welhome-backend/sante-service:/w" -w /w \
  mcr.microsoft.com/dotnet/sdk:8.0 dotnet test SanteService.Tests/SanteService.Tests.csproj   # 9 tests
```

Sous Windows avec Git Bash, ajoutez `MSYS_NO_PATHCONV=1` devant `docker` et remplacez `$(pwd)` par `$(pwd -W)`. (Seule cette variante Windows a été essayée.)

Si Java 17 et Maven, ou .NET 8, sont installés : `make test-auth` et `make test-sante`. (Non essayé : outils absents du poste.)

### De bout en bout (Playwright)

La démo locale doit tourner. Les tests créent de faux comptes (`@example.test`) et refusent toute adresse autre que `127.0.0.1` ou `localhost`.

```sh
cd e2e
npm ci
npx playwright install chromium
npx playwright test          # ordinateur (1280 px) et mobile (390 px)
```

Résultat attendu : 36 réussis et 2 ignorés (les captures). Deux tests marqués `test.fail` décrivent un défaut connu (photos CROUS) : ils « réussissent » tant que le défaut existe.
Démo sur un autre port : `WELHOME_E2E_URL=http://127.0.0.1:23000 npx playwright test`. Détails : [e2e/README.md](e2e/README.md).

## Pour aller plus loin

- [docs/ARCHITECTURE-MICROSERVICES.md](docs/ARCHITECTURE-MICROSERVICES.md) et [docs/ARCHITECTURE-BASES-DONNEES.md](docs/ARCHITECTURE-BASES-DONNEES.md) : architecture actuelle (elle changera au sprint 2).
- `.env.example` : variables du mode développement (`welhome-backend/docker-compose.yml`, quatre bases et passerelle).
- [welhome-backend/README.md](welhome-backend/README.md) : contenu du dossier serveur.
