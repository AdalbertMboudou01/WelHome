# Journal des modifications

Les changements de WelHome, sprint par sprint. Le plus récent est en haut.

Légende : ✅ Disponible (contrôlé par @qasec) · ☑️ Livré, sans contrôle dédié de @qasec · 🚧 Pas encore en service.

## Sprint 1 — Fiable et honnête (20/12/2026)

Objectif : n'afficher que ce qui marche vraiment, avec des informations vérifiées sur les sites officiels.
Validé par @qasec le 20/12/2026 (version contrôlée : commit `f51e53b` ; tests ajoutés : `feb5c8f`).

### Pour l'étudiant

- ✅ **Inscription en deux étapes** : choisir sa ville, puis créer ses identifiants. Un double clic ne crée qu'un seul compte. Les erreurs de saisie sont expliquées.
- ✅ **Connexion plus sûre** : après la connexion, WelHome vous ramène uniquement vers une de ses propres pages. Un lien piégé ne peut pas vous envoyer vers un autre site.
- ✅ **Déconnexion** : le bouton « retour » du navigateur ne rouvre plus le tableau de bord.
- ✅ **Logement** : les résidences CROUS de votre commune. Les villes qui portent le même nom sont bien distinguées (par exemple Saint-Denis en Seine-Saint-Denis et Saint-Denis à La Réunion).
- ☑️ **Loyer** : chaque résidence CROUS affiche son loyer minimum réel.
- ✅ **Aide au logement (APL)** : explications réécrites d'après Service-Public (règle du 1er juillet 2026, exceptions, droit ouvert le mois suivant la demande).
- ✅ **Emploi** : sans connexion à France Travail, la page affiche « Offres indisponibles » au lieu de fausses offres. La règle des 964 heures de travail par an (60 % d'un temps plein) est expliquée, avec le cas des étudiants algériens à part.
- ✅ **Santé** : les numéros d'urgence (15, 17, 18, 112 et 114 par SMS) restent affichés, même quand le service santé est en panne. Les guides (Sécurité sociale, carte européenne d'assurance maladie) suivent les pages officielles d'ameli et de Service-Public.
- ✅ **En cas de panne** : un écran clair avec un bouton « Réessayer ». Vous restez connecté.
- ✅ **Paramètres** : votre prénom est enregistré ou effacé, et le reste après rechargement de la page.
- ✅ **Liens vérifiés** : aucune erreur 404 sur les 46 liens externes et les 17 pages parcourues ; 3 liens (Leboncoin, SeLoger, APEC) à ouvrir à la main.
- ✅ **Nouvelle police d'écriture (Figtree)**, servie directement par WelHome : votre navigateur ne contacte pas Google.
- ☑️ **Plus d'éléments factices** : retrait des ressources inventées, du faux chargement, de la recherche, de la cloche de notifications, des réglages de notifications, du bouton « English » et du lien « mot de passe oublié », qui ne fonctionnaient pas.
- ☑️ **Mobile** : boutons plus grands (48 px de haut), plus faciles à toucher.

### Pour l'équipe

- ✅ **Démo locale complète** en conteneurs (`welhome-backend/docker-compose.demo.yml`) : site, comptes (auth), santé et leurs bases. Les secrets sont générés au premier démarrage. Voir le [README](README.md).
- ✅ **Mots de passe de base obligatoires** : auth et santé refusent de démarrer sans mot de passe, avec un message clair.
- ✅ **Exposition réduite** : bases, passerelle et démo n'écoutent que sur `127.0.0.1` ; les bases de la démo ne sont pas publiées.
- ✅ **Données externes (`/api/external/*`)** : 400 si la demande est invalide, 503 si la clé manque, toujours avec un message lisible par un étudiant (`meta.error`). Une réponse 200 avec une liste vide veut dire « aucun résultat ».
- ☑️ **Données externes, suite** : 502 si la source est en panne ; le jeu de données CROUS est gardé 12 h ; le jeton France Travail est renouvelé automatiquement.
- ✅ **En-têtes de sécurité** sur les pages : `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` ; `X-Powered-By` retiré.
- ☑️ **Langue** : pages déclarées en français (`lang="fr"`).
- ✅ **Frontend remis d'aplomb** : Next.js 16.5.3, npm seul (fichier pnpm supprimé), 0 vulnérabilité à `npm audit`, ESLint, contrôle des types et build sans erreur.
- ✅ **Tests** : frontend 0 → 188 (Vitest) ; auth 18 → 20 ; santé 4 → 9 ; nouveaux tests de bout en bout Playwright (36 réussis, ordinateur et mobile 390 px), qui refusent de tourner ailleurs qu'en local.
- 🚧 **Intégration continue** (`.github/workflows/ci.yml` : frontend, auth, santé) : écrite, pas encore exécutée sur GitHub.

### Limites connues

- **Services supprimés au sprint 2** : `job-service`, `logement-service` et `sante-service` disparaîtront (un seul service de comptes restera). Ils ne sont plus modifiés.
- **Photos CROUS** : le serveur du CROUS coupe parfois l'envoi d'une photo ; la carte montre alors une icône d'image cassée. Les photos sont aussi très lourdes. À corriger en priorité.
- **Emploi sans clé France Travail** : le bouton « Réessayer » ne change rien, et le message cite le site de France Travail sans lien.
- **Inscription** : deux villes de même nom ne se distinguent que par leur code INSEE (le département n'est pas affiché).
- **Saint-Denis (93)** : la « Résidence de Stains » apparaît, car le CROUS la rattache à Saint-Denis.
- **Textes commerciaux sans source** : « Leboncoin, le plus grand parc locatif de France », « Indeed, le plus utilisé en France ».
- **Connexion** : l'exemple « •••••••• » dans le champ mot de passe fait croire qu'il est déjà rempli.
- **Console du navigateur** : 2 erreurs 404 sur chaque page (`/_vercel/insights/script.js`) ; une requête `/api/auth/me` reste en attente sur le tableau de bord, sans effet visible.
- **Session** : le jeton est gardé dans le `localStorage` du navigateur ; à revoir au sprint 2 avec la politique de sécurité du contenu (CSP).
- **Non testé** : connexion lente, vraie API France Travail (pas de clé), navigateurs autres que Chromium (Firefox, Safari, vrai téléphone), lecteur d'écran, contrastes. Leboncoin, SeLoger et APEC bloquent les robots : liens à ouvrir à la main.
