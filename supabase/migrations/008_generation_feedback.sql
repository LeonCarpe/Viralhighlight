-- Add feedback columns to generation_history
ALTER TABLE generation_history
    ADD COLUMN IF NOT EXISTS rating SMALLINT CHECK (rating IN (-1, 1)),
    ADD COLUMN IF NOT EXISTS rated_item_index SMALLINT,
    ADD COLUMN IF NOT EXISTS rated_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_generation_history_rating
    ON generation_history(tool_slug, rating)
    WHERE rating IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_generation_history_user_rating
    ON generation_history(user_id, tool_slug, rating)
    WHERE rating = 1;
