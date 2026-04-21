-- Base : welhome_job
-- Enrichissement des offres jobs étudiants (pas de référentiel « type de contrat » : domaine unique).
-- psql : \c welhome_job

BEGIN;

ALTER TABLE job_offer
    ADD COLUMN IF NOT EXISTS slug VARCHAR(160) UNIQUE,
    ADD COLUMN IF NOT EXISTS application_url VARCHAR(512);

CREATE INDEX IF NOT EXISTS idx_job_offer_active ON job_offer (active);

COMMIT;
