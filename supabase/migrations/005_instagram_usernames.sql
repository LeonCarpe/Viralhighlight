-- Instagram username cache for instant dropdown search (~10ms)
-- Grows organically: every successful account analysis upserts the username.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS instagram_usernames (
    username        TEXT PRIMARY KEY,
    full_name       TEXT NOT NULL DEFAULT '',
    followers       INTEGER NOT NULL DEFAULT 0,
    is_verified     BOOLEAN NOT NULL DEFAULT false,
    profile_pic_url TEXT NOT NULL DEFAULT '',
    platform        TEXT NOT NULL DEFAULT 'instagram',
    last_searched   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- B-tree prefix index for fast ILIKE 'query%' (sub-5ms)
CREATE INDEX IF NOT EXISTS idx_ig_username_prefix ON instagram_usernames (username text_pattern_ops);

-- Trigram GIN index for fuzzy matching (sub-20ms)
CREATE INDEX IF NOT EXISTS idx_ig_username_trgm ON instagram_usernames USING GIN (username gin_trgm_ops);

-- Sort by followers for "most popular first" results
CREATE INDEX IF NOT EXISTS idx_ig_username_followers ON instagram_usernames (followers DESC);
