-- Base : welhome_auth
-- À appliquer après sauvegarde ; nécessite ensuite UserProfile / UserPreference en JPA + endpoints API.
-- psql : \c welhome_auth

BEGIN;

-- Profil affichable (optionnel — dénormalisé volontairement pour limiter les jointures auth)
CREATE TABLE IF NOT EXISTS user_profile (
    user_id     BIGINT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    first_name  VARCHAR(100),
    last_name   VARCHAR(100),
    locale      VARCHAR(8) NOT NULL DEFAULT 'fr',
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Préférences (remplace le-only localStorage côté paramètres)
CREATE TABLE IF NOT EXISTS user_preferences (
    user_id           BIGINT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    notify_email      BOOLEAN NOT NULL DEFAULT TRUE,
    notify_updates    BOOLEAN NOT NULL DEFAULT TRUE,
    notify_weekly_tips BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_profile_locale ON user_profile (locale);

COMMIT;
