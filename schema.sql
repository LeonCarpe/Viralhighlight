-- ViralHighlight — Neon PostgreSQL schema
-- Ejecutar en el SQL Editor de Neon Console (https://console.neon.tech)

-- ── Usuarios ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email               TEXT UNIQUE NOT NULL,
    name                TEXT,
    avatar_url          TEXT,
    password_hash       TEXT,                          -- NULL para usuarios de Google OAuth
    plan                TEXT NOT NULL DEFAULT 'free'
                            CHECK (plan IN ('free', 'pro')),
    stripe_customer_id  TEXT UNIQUE,
    credits_remaining   INT NOT NULL DEFAULT 50,
    credits_used        INT NOT NULL DEFAULT 0,
    credits_reset_at    TIMESTAMPTZ NOT NULL DEFAULT (NOW() + interval '30 days'),
    locale              TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'es', 'it', 'pt', 'fr', 'de', 'zh', 'hi', 'ru')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS users_email_idx ON users(email);
CREATE INDEX IF NOT EXISTS users_last_active_idx ON users(last_active_at);

-- ── Guest usage tracking (IP → 1 lifetime use) ──────────────────────────────
CREATE TABLE IF NOT EXISTS guest_usage (
    ip              TEXT PRIMARY KEY,
    used            BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Suscripciones ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stripe_subscription_id  TEXT UNIQUE,
    stripe_customer_id      TEXT,
    plan                    TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
    status                  TEXT NOT NULL DEFAULT 'active',
    current_period_start    TIMESTAMPTZ,
    current_period_end      TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions(user_id);

-- ── Cuentas rastreadas (Viral Radar) ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tracked_accounts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform        TEXT NOT NULL,
    handle          TEXT NOT NULL,
    display_name    TEXT,
    profile_url     TEXT,
    follower_count  BIGINT DEFAULT 0,
    avatar_url      TEXT,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, platform, handle)
);

CREATE INDEX IF NOT EXISTS tracked_accounts_user_id_idx ON tracked_accounts(user_id);

-- ── Inspiraciones guardadas (Viral Library) ──────────────────────────────────
CREATE TABLE IF NOT EXISTS saved_inspirations (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type        TEXT NOT NULL,
    item_id     TEXT NOT NULL,
    data        JSONB DEFAULT '{}',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, item_id)
);

CREATE INDEX IF NOT EXISTS saved_inspirations_user_id_idx ON saved_inspirations(user_id);

-- ── Log de uso ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usage_log (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action              TEXT NOT NULL,
    tool                TEXT,
    credits_cost        INT NOT NULL DEFAULT 0,
    model_used          TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migration: add credit columns if upgrading existing DB
ALTER TABLE users ADD COLUMN IF NOT EXISTS credits_remaining INT NOT NULL DEFAULT 50;
ALTER TABLE users ADD COLUMN IF NOT EXISTS credits_used INT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS credits_reset_at TIMESTAMPTZ NOT NULL DEFAULT (date_trunc('month', NOW()) + interval '1 month');
ALTER TABLE usage_log ADD COLUMN IF NOT EXISTS credits_cost INT NOT NULL DEFAULT 0;
ALTER TABLE usage_log ADD COLUMN IF NOT EXISTS model_used TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'es', 'it', 'pt', 'fr', 'de', 'zh', 'hi', 'ru'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS usage_log_user_date_idx ON usage_log(user_id, created_at);

-- ── Trigger updated_at ───────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER subscriptions_updated_at
    BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Posts virales (Viral Library) ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS viral_posts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform            TEXT NOT NULL CHECK (platform IN ('tiktok', 'instagram', 'youtube', 'linkedin', 'twitter')),
    external_id         TEXT,                          -- ID del post en la plataforma
    url                 TEXT,
    creator_handle      TEXT,
    creator_name        TEXT,
    caption             TEXT,
    hashtags            TEXT[],
    niche               TEXT,
    views               BIGINT DEFAULT 0,
    likes               BIGINT DEFAULT 0,
    comments            BIGINT DEFAULT 0,
    shares              BIGINT DEFAULT 0,
    saves               BIGINT DEFAULT 0,
    engagement_rate     NUMERIC(6,4) DEFAULT 0,
    hook_type           TEXT,                          -- curiosity, story, bold-claim, etc.
    content_format      TEXT,                          -- tutorial, listicle, storytime, etc.
    hook_text           TEXT,                          -- First sentence / opening line
    why_it_worked       TEXT,
    pattern_tags        TEXT[],
    thumbnail_url       TEXT,
    posted_at           TIMESTAMPTZ,
    detected_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (platform, external_id)
);

CREATE INDEX IF NOT EXISTS viral_posts_platform_idx ON viral_posts(platform);
CREATE INDEX IF NOT EXISTS viral_posts_niche_idx ON viral_posts(niche);
CREATE INDEX IF NOT EXISTS viral_posts_detected_at_idx ON viral_posts(detected_at DESC);

-- ── Patrones virales detectados ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS viral_patterns (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                TEXT NOT NULL,
    niche               TEXT NOT NULL,
    platform            TEXT,
    hook_framework      TEXT NOT NULL,
    content_format      TEXT NOT NULL,
    avg_engagement_rate NUMERIC(6,4) DEFAULT 0,
    sample_count        INT DEFAULT 0,
    example_hooks       TEXT[],
    why_it_works        TEXT,
    trend_direction     TEXT CHECK (trend_direction IN ('rising', 'stable', 'declining')),
    first_seen_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS viral_patterns_niche_idx ON viral_patterns(niche);
CREATE INDEX IF NOT EXISTS viral_patterns_platform_idx ON viral_patterns(platform);

CREATE OR REPLACE TRIGGER viral_patterns_updated_at
    BEFORE UPDATE ON viral_patterns
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Tendencias (Trend Discovery) ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS trends (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title               TEXT NOT NULL,
    description         TEXT,
    niche               TEXT NOT NULL,
    platforms           TEXT[],
    signal_score        INT DEFAULT 50 CHECK (signal_score BETWEEN 0 AND 100),
    momentum            TEXT CHECK (momentum IN ('rising', 'peak', 'declining')),
    example_content     JSONB DEFAULT '[]',
    related_hashtags    TEXT[],
    related_hooks       TEXT[],
    first_detected_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS trends_niche_idx ON trends(niche);
CREATE INDEX IF NOT EXISTS trends_signal_score_idx ON trends(signal_score DESC);
CREATE INDEX IF NOT EXISTS trends_last_updated_at_idx ON trends(last_updated_at DESC);

-- ── Cuentas propias del usuario (Viral Radar — "Mis Cuentas") ─────────────────
CREATE TABLE IF NOT EXISTS user_own_accounts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform            TEXT NOT NULL CHECK (platform IN ('tiktok', 'instagram', 'youtube', 'twitter')),
    handle              TEXT NOT NULL,
    niche               TEXT,
    follower_count      BIGINT DEFAULT 0,
    avg_views           BIGINT DEFAULT 0,
    avg_engagement_rate NUMERIC(6,4) DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, platform, handle)
);

CREATE INDEX IF NOT EXISTS user_own_accounts_user_id_idx ON user_own_accounts(user_id);

-- ── Posts de cuentas rastreadas ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS posts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id          UUID NOT NULL REFERENCES tracked_accounts(id) ON DELETE CASCADE,
    platform            TEXT NOT NULL,
    post_url            TEXT NOT NULL,
    thumbnail_url       TEXT,
    caption             TEXT NOT NULL DEFAULT '',
    hashtags            TEXT[] DEFAULT '{}',
    views               BIGINT NOT NULL DEFAULT 0,
    likes               BIGINT NOT NULL DEFAULT 0,
    comments            BIGINT NOT NULL DEFAULT 0,
    shares              BIGINT NOT NULL DEFAULT 0,
    saves               BIGINT DEFAULT 0,
    posted_at           TIMESTAMPTZ NOT NULL,
    scanned_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    viral_score         INT DEFAULT 0,
    viral_status        TEXT DEFAULT 'normal' CHECK (viral_status IN ('normal', 'rising', 'viral', 'high_viral')),
    is_detected_viral   BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS posts_account_id_idx ON posts(account_id);
CREATE INDEX IF NOT EXISTS posts_posted_at_idx ON posts(posted_at DESC);
CREATE INDEX IF NOT EXISTS posts_viral_score_idx ON posts(viral_score DESC);

-- ── Baselines por cuenta ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS account_baselines (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id          UUID NOT NULL UNIQUE REFERENCES tracked_accounts(id) ON DELETE CASCADE,
    avg_views           NUMERIC DEFAULT 0,
    avg_likes           NUMERIC DEFAULT 0,
    avg_comments        NUMERIC DEFAULT 0,
    avg_shares          NUMERIC DEFAULT 0,
    avg_engagement_rate NUMERIC(6,4) DEFAULT 0,
    posts_analyzed      INT DEFAULT 0,
    calculated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Insights IA para posts virales ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_insights (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id             UUID NOT NULL UNIQUE REFERENCES posts(id) ON DELETE CASCADE,
    hook_breakdown      TEXT,
    content_structure   TEXT,
    storytelling_pattern TEXT,
    why_viral           TEXT,
    generated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Alertas virales ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS viral_alerts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type                TEXT NOT NULL CHECK (type IN ('viral_post', 'high_viral', 'emerging_trend', 'early_viral')),
    title               TEXT NOT NULL,
    description         TEXT,
    related_post_id     UUID REFERENCES posts(id) ON DELETE SET NULL,
    is_read             BOOLEAN DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS viral_alerts_user_id_idx ON viral_alerts(user_id);
CREATE INDEX IF NOT EXISTS viral_alerts_created_at_idx ON viral_alerts(created_at DESC);

-- Migration: add last_scanned_at to tracked_accounts if missing
ALTER TABLE tracked_accounts ADD COLUMN IF NOT EXISTS last_scanned_at TIMESTAMPTZ;

-- ── Viral Radar: Videos analizados (on-demand analysis) ───────────────────────
CREATE TABLE IF NOT EXISTS viral_videos (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform            TEXT NOT NULL,
    username            TEXT NOT NULL DEFAULT '',
    video_id            TEXT NOT NULL,
    video_url           TEXT,
    thumbnail           TEXT,
    caption             TEXT NOT NULL DEFAULT '',
    hashtags            TEXT[] DEFAULT '{}',
    views               BIGINT DEFAULT 0,
    likes               BIGINT DEFAULT 0,
    comments            BIGINT DEFAULT 0,
    shares              BIGINT DEFAULT 0,
    saves               BIGINT DEFAULT 0,
    viral_score         INT DEFAULT 0,
    engagement_rate     NUMERIC(8,4) DEFAULT 0,
    niche               TEXT,
    posted_at           TIMESTAMPTZ,
    analyzed_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (platform, video_id)
);

CREATE INDEX IF NOT EXISTS viral_videos_platform_idx ON viral_videos(platform);
CREATE INDEX IF NOT EXISTS viral_videos_viral_score_idx ON viral_videos(viral_score DESC);
CREATE INDEX IF NOT EXISTS viral_videos_niche_idx ON viral_videos(niche);

-- ── Análisis completo de video viral ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS viral_analysis (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id            UUID NOT NULL REFERENCES viral_videos(id) ON DELETE CASCADE,
    user_id             UUID REFERENCES users(id) ON DELETE SET NULL,
    hook_text           TEXT,
    hook_type           TEXT,
    hook_strength_score INT,
    hook_explanation    TEXT,
    script_structure    JSONB DEFAULT '{}',
    viral_elements      TEXT[] DEFAULT '{}',
    viral_reasoning     TEXT,
    replication_steps   TEXT[] DEFAULT '{}',
    generated_ideas     JSONB DEFAULT '[]',
    analyzed_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (video_id, user_id)
);

CREATE INDEX IF NOT EXISTS viral_analysis_video_id_idx ON viral_analysis(video_id);
CREATE INDEX IF NOT EXISTS viral_analysis_user_id_idx ON viral_analysis(user_id);

-- ── Transcripciones de video ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS video_transcripts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id            UUID NOT NULL UNIQUE REFERENCES viral_videos(id) ON DELETE CASCADE,
    transcript          TEXT NOT NULL,
    caption             TEXT,
    on_screen_text      TEXT[] DEFAULT '{}',
    source              TEXT DEFAULT 'ai_estimated',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Hooks virales detectados ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS viral_hooks (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform                TEXT,
    hook_text               TEXT NOT NULL,
    hook_type               TEXT NOT NULL,
    strength_score          INT DEFAULT 0,
    views_when_detected     BIGINT DEFAULT 0,
    source_video_id         TEXT,
    niche                   TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS viral_hooks_platform_idx ON viral_hooks(platform);
CREATE INDEX IF NOT EXISTS viral_hooks_hook_type_idx ON viral_hooks(hook_type);
CREATE INDEX IF NOT EXISTS viral_hooks_strength_idx ON viral_hooks(strength_score DESC);

-- ── Cache de cuentas sociales (Instagram / TikTok) ────────────────────────────
-- Almacena perfiles y posts para evitar llamadas repetidas a RapidAPI.
CREATE TABLE IF NOT EXISTS viral_accounts (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform    TEXT NOT NULL,
    username    TEXT NOT NULL,
    data        JSONB NOT NULL DEFAULT '{}',   -- ScrapedInstagramAccount JSON
    posts_data  JSONB DEFAULT NULL,            -- ScrapedInstagramPost[] JSON
    fetched_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (platform, username)
);

CREATE INDEX IF NOT EXISTS viral_accounts_platform_username_idx ON viral_accounts(platform, username);
CREATE INDEX IF NOT EXISTS viral_accounts_fetched_at_idx ON viral_accounts(fetched_at DESC);

-- Migration 001: credit packs
ALTER TABLE users ADD COLUMN IF NOT EXISTS pack_credits INT NOT NULL DEFAULT 0 CHECK (pack_credits >= 0);

-- One row per paid Checkout session, so a retried webhook never grants credits twice.
CREATE TABLE IF NOT EXISTS credit_pack_purchases (
    stripe_session_id TEXT PRIMARY KEY,
    user_id           UUID NOT NULL REFERENCES users(id),
    credits           INT NOT NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
