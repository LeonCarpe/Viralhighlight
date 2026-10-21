-- Credit packs: purchased credits live in their own balance and never reset.
ALTER TABLE users ADD COLUMN IF NOT EXISTS pack_credits INT NOT NULL DEFAULT 0 CHECK (pack_credits >= 0);

-- One row per paid Checkout session, so a retried webhook never grants credits twice.
CREATE TABLE IF NOT EXISTS credit_pack_purchases (
    stripe_session_id TEXT PRIMARY KEY,
    user_id           UUID NOT NULL REFERENCES users(id),
    credits           INT NOT NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
