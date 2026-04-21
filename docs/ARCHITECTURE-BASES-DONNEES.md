# Étape 2 — Les 4 bases PostgreSQL WelHome

Ce document aligne la **vision données** avec l’architecture microservices : **une base par service**, **aucune clé étrangère entre bases** (cohérence assurée par l’application et le JWT).

## Principes

| Principe | Détail |
|----------|--------|
| Isolation | Chaque microservice possède **sa** base (`welhome_*`), déployée dans **son** conteneur Docker `db_*`. |
| Pas de FK cross-DB | L’identité utilisateur côté domaine est portée par le **JWT** (email / `sub`). Les tables métier ne référencent pas `users.id` d’une autre base. |
| Évolutions | Spring / JPA : `ddl-auto` (dev). Symfony : **Doctrine Migrations**. .NET : `EnsureCreated` + seed (adapter pour la prod). |
| Secrets | Utilisateur / mot de passe PostgreSQL : variables `WELHOME_POSTGRES_*` et `.env` racine (voir `.env.example`). |

## Inventaire par base

### 1. `welhome_auth` (port hôte **15432**, conteneur `welhome-db-auth`)

| Table | Rôle | Colonnes principales |
|-------|------|----------------------|
| `users` | Comptes applicatifs | `id`, `email` (unique), `password` (hash), `created_at` |

**Manques fonctionnels courants** : prénom/nom, préférences notifications, locale — voir `sql/recommended/01_auth_extensions.sql`.

---

### 2. `welhome_job` (port **15433**, `welhome-db-job`)

| Table | Rôle |
|-------|------|
| `job_offer` | Offres **jobs étudiants** (titre, description, ville, employeur, horaires, `active`, `created_at`, `slug`, `application_url`) |
| `doctrine_migration_versions` | Historique des migrations Doctrine (si migrations exécutées) |

**Pistes d’évolution** : colonnes `slug`, `application_url` (pas de référentiel « type de contrat ») — voir `sql/recommended/02_job_extensions.sql`.

---

### 3. `welhome_logement` (port **15434**, `welhome-db-logement`)

| Table | Rôle |
|-------|------|
| `housing_guide` | Guides (titre, résumé, source, URL, `category` texte) |

**Pistes** : `slug` unique, `content_json` pour étapes / liens structurés — `sql/recommended/03_logement_extensions.sql`.

---

### 4. `welhome_sante` (port **15435**, `welhome-db-sante`)

| Table | Rôle |
|-------|------|
| `sante_guide` | Guides santé (même forme conceptuelle que logement) |

**Pistes** : idem logement — `sql/recommended/04_sante_extensions.sql`.

---

## Chaînes de connexion (rappel)

Variables typiques sur l’hôte après `docker compose up -d` :

- **Auth / Logement (JDBC)** : `jdbc:postgresql://127.0.0.1:15432/welhome_auth` (adapter le port par service).
- **Job (Symfony)** : `postgresql://welhome:<mdp>@127.0.0.1:15433/welhome_job?serverVersion=16&charset=utf8`
- **Santé (.NET)** : `Host=127.0.0.1;Port=15435;Database=welhome_sante;Username=welhome;Password=<mdp>`

Détail : `.env.example` à la racine du monorepo.

## Scripts SQL recommandés (optionnels)

Le dossier `sql/recommended/` contient des **ébauches DDL** à appliquer manuellement (`psql` ou client SQL) **après revue**. Elles ne sont **pas** exécutées automatiquement au build : il faudra aussi ajouter les **entités / migrations** correspondantes dans chaque service.

| Fichier | Base | But |
|---------|------|-----|
| `01_auth_extensions.sql` | `welhome_auth` | Profil léger + préférences utilisateur |
| `02_job_extensions.sql` | `welhome_job` | Colonnes `slug`, `application_url` (offres jobs étudiants) |
| `03_logement_extensions.sql` | `welhome_logement` | Slug + contenu JSON optionnel |
| `04_sante_extensions.sql` | `welhome_sante` | Idem logement |

Voir `sql/README.md` pour l’usage.

## Cohérence avec le frontend

- **Paramètres** : tant que les préférences ne sont pas en base (`user_preferences`), elles restent **localStorage** — la table recommandée permet une persistance alignée.
- **Fiches détail** : enrichir `housing_guide` / `sante_guide` évite la duplication de contenu statique dans Next.js.

## Référence machine

`config/welhome-databases.json` — inventaire structuré (même information que ce document, exploitable par des scripts).
