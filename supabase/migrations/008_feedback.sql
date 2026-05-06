-- Add feedback columns to generation_history
ALTER TABLE generation_history
  ADD COLUMN IF NOT EXISTS rating     SMALLINT CHECK (rating IN (-1, 1)),
  ADD COLUMN IF NOT EXISTS rated_at   TIMESTAMPTZ;

-- Index for fast lookup of top-rated generations
CREATE INDEX IF NOT EXISTS idx_generation_history_rating
  ON generation_history (user_id, tool_slug, rating, created_at DESC)
  WHERE rating = 1;
