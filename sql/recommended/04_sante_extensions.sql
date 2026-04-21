-- Base : welhome_sante
-- Même logique que logement pour garder les deux domaines alignés.
-- psql : \c welhome_sante

BEGIN;

ALTER TABLE sante_guide
    ADD COLUMN IF NOT EXISTS slug VARCHAR(200) UNIQUE,
    ADD COLUMN IF NOT EXISTS content_json JSONB;

COMMENT ON COLUMN sante_guide.slug IS 'Identifiant URL stable ; remplace le contenu statique Next pour la fiche détail';
COMMENT ON COLUMN sante_guide.content_json IS 'Optionnel : étapes, astuces, liens structurés';

CREATE INDEX IF NOT EXISTS idx_sante_guide_category ON sante_guide (category);

COMMIT;
