-- Démo WelHome : 6 fiches logement par ville (Paris, Lyon, Grenoble) = 18 lignes.
-- ville_cible doit correspondre exactement au nom de commune dans le JWT (inscription).
--
-- Option A (recommandé, pas de mot de passe à saisir) — depuis la racine du dépôt WelHome :
--   docker exec -i welhome-db-logement psql -U welhome -d welhome_logement -v ON_ERROR_STOP=1 \
--     -f - < welhome-backend/logement-service/scripts/seed-demo-villes-housing.sql
--
-- Option B — depuis l’hôte (utiliser le couple user/mot de passe réellement accepté par PostgreSQL,
-- souvent welhome / welhome_dev si les conteneurs ont été créés avec les valeurs par défaut du compose,
-- et non les variables actuelles du .env si le volume existe déjà) :
--   PGPASSWORD=welhome_dev psql -h 127.0.0.1 -p 15434 -U welhome -d welhome_logement -v ON_ERROR_STOP=1 \
--     -f welhome-backend/logement-service/scripts/seed-demo-villes-housing.sql

BEGIN;

DELETE FROM housing_guide WHERE slug LIKE 'demo-ville-%';

INSERT INTO housing_guide (title, summary, source_name, source_url, category, slug, ville_cible, content_json) VALUES
-- Paris (6)
('Résidences CROUS et demande de logement (Paris)', 'Calendrier des campagnes, dossier social, critères de priorité pour Paris et petite couronne.', 'Messervices étudiant', 'https://www.messervices.etudiant.gouv.fr/', 'LOGEMENT_ETUDIANT', 'demo-ville-paris-crous', 'Paris', '{"version":1,"steps":[{"title":"Constituer le dossier","body":"Pièces d''identité, avis d''imposition, justificatif de scolarité."}]}'::jsonb),
('APL et aides au logement à Paris', 'Simulateurs, démarches CAF Paris, cumul avec bourse sur critères sociaux.', 'CAF Paris', 'https://www.caf.fr/', 'APL', 'demo-ville-paris-apl', 'Paris', NULL),
('Caution locative Visale (région parisienne)', 'Garantie gratuite pour rassurer les bailleurs ; délais et éligibilité étudiants.', 'Action Logement', 'https://www.visale.fr/', 'GARANT', 'demo-ville-paris-visale', 'Paris', NULL),
('Colocation à Paris : bail, caution, état des lieux', 'Bonnes pratiques pour un bail solidaire, clause de solidarité, inventaire.', 'Service-Public.fr', 'https://www.service-public.fr/', 'DROITS_BAIL', 'demo-ville-paris-coloc', 'Paris', NULL),
('Arnaques aux faux logements étudiants', 'Signaux d''alerte, vérifier l''annonce, ne jamais payer avant visite.', 'Inc-conso / DGCCRF', 'https://www.economie.gouv.fr/', 'ALERTE', 'demo-ville-paris-arnaques', 'Paris', NULL),
('Mobilité internationale et logement temporaire', 'Solutions courtes durées, résidences, sous-location encadrée.', 'Campus France', 'https://www.campusfrance.org/', 'MOBILITE', 'demo-ville-paris-mobilite', 'Paris', NULL),

-- Lyon (6)
('Logement étudiant à Lyon : CROUS et résidences', 'Demande en ligne, critères, vie du campus Lyon.', 'CROUS Lyon', 'https://www.crous-lyon.fr/', 'LOGEMENT_ETUDIANT', 'demo-ville-lyon-crous', 'Lyon', NULL),
('Aides locales et dispositifs métropole Lyon', 'Dispositifs d''aide complémentaires selon ressources et composition du foyer.', 'Métropole de Lyon', 'https://www.grandlyon.com/', 'AIDE_LOCALE', 'demo-ville-lyon-metropole', 'Lyon', NULL),
('Visale et recherche de colocation à Lyon', 'Constituer un dossier solide pour la colocation près des campus.', 'Visale', 'https://www.visale.fr/', 'GARANT', 'demo-ville-lyon-visale', 'Lyon', NULL),
('Marché locatif étudiant Lyon 7e / Gerland', 'Quartiers fréquentés, transports, budget loyer indicatif.', 'Lyon Capitale (info)', 'https://www.lyon.fr/', 'RECHERCHE', 'demo-ville-lyon-quartiers', 'Lyon', NULL),
('Dossier locatif : pièces indispensables', 'Garant, justificatifs, caution, assurance habitation.', 'Service-Public.fr', 'https://www.service-public.fr/', 'DOSSIER', 'demo-ville-lyon-dossier', 'Lyon', NULL),
('Logement accessible et aides handicap étudiant', 'Aménagements, aides complémentaires, contacts campus.', 'Handicap.gouv', 'https://handicap.gouv.fr/', 'ACCESSIBILITE', 'demo-ville-lyon-handicap', 'Lyon', NULL),

-- Grenoble (6)
('Résidences universitaires Grenoble / UGA', 'Candidature, priorités, vie en résidence près des campus.', 'CROUS Grenoble Alpes', 'https://www.crous-grenoble.fr/', 'LOGEMENT_ETUDIANT', 'demo-ville-grenoble-crous', 'Grenoble', NULL),
('APL et CAF Isère pour les étudiants', 'Simulation, versement, changement de situation.', 'CAF Isère', 'https://www.caf.fr/', 'APL', 'demo-ville-grenoble-apl', 'Grenoble', NULL),
('Colocation et petites surfaces à Grenoble', 'Budget, charges, chauffage en montagne : points de vigilance.', 'ADIL Isère', 'https://www.adil38.org/', 'COLOC', 'demo-ville-grenoble-coloc', 'Grenoble', NULL),
('Logement près des tramways et campus', 'Lignes A/B/C, temps de trajet, quartiers étudiants.', 'SMTC Grenoble', 'https://www.smtc-grenoble.org/', 'TRANSPORT', 'demo-ville-grenoble-transport', 'Grenoble', NULL),
('Ski et saisonnier : résidence principale et bail', 'Attention aux clauses saisonnières et sous-location interdite.', 'Service-Public.fr', 'https://www.service-public.fr/', 'SAISON', 'demo-ville-grenoble-saison', 'Grenoble', NULL),
('Assurance habitation étudiant obligatoire', 'Responsabilité civile, multirisque habitation, comparer les offres.', 'Inc-conso', 'https://www.economie.gouv.fr/', 'ASSURANCE', 'demo-ville-grenoble-assurance', 'Grenoble', NULL);

COMMIT;
