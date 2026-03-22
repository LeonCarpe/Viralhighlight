-- Generation history: stores the last 50 generations per user
CREATE TABLE IF NOT EXISTS generation_history (
    id          BIGSERIAL PRIMARY KEY,
    user_id     TEXT NOT NULL,
    tool_slug   TEXT NOT NULL,
    input_data  JSONB NOT NULL DEFAULT '{}',
    results     TEXT[] NOT NULL DEFAULT '{}',
    locale      TEXT NOT NULL DEFAULT 'en',
    credits_used INT NOT NULL DEFAULT 1,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generation_history_user ON generation_history(user_id, created_at DESC);

-- Automatically delete entries older than 90 days or beyond the 50-most-recent per user
-- (handled in application logic for simplicity)
