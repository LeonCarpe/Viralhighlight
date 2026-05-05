-- Add survey columns to users table
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS login_count       INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS survey_completed_at TIMESTAMPTZ;

-- Create user surveys table
CREATE TABLE IF NOT EXISTS user_surveys (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stars      SMALLINT NOT NULL CHECK (stars BETWEEN 1 AND 5),
  opinion    TEXT,
  improvements TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_user_surveys_user_id ON user_surveys(user_id);
