-- Base : welhome_logement
-- Puis : colonnes mappées dans HousingGuide + API ; contenu JSON optionnel pour fiches détail.
-- psql : \c welhome_logement

BEGIN;

ALTER TABLE housing_guide
    ADD COLUMN IF NOT EXISTS slug VARCHAR(200) UNIQUE,
    ADD COLUMN IF NOT EXISTS content_json JSONB;

COMMENT ON COLUMN housing_guide.slug IS 'Identifiant URL stable (ex. aides-apl) ; à remplir pour aligner le front [slug]';
COMMENT ON COLUMN housing_guide.content_json IS 'Optionnel : étapes, astuces, liens structurés pour la fiche détail';

CREATE INDEX IF NOT EXISTS idx_housing_guide_category ON housing_guide (category);

COMMIT;
