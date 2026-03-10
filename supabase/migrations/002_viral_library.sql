-- ============================================================
-- Viral Library — Database Schema
-- ============================================================
-- Run after 001_viral_radar.sql:
--   supabase db push
-- ============================================================

-- ─────────────────────────────────────────────────────────────
-- 1. VIRAL LIBRARY POSTS
-- Stores all viral posts with full AI analysis.
-- Populated by the cron job, admin imports, and Viral Radar.
-- ─────────────────────────────────────────────────────────────
create table if not exists viral_library_posts (
    id                  text primary key,         -- e.g. v_001
    platform            text not null check (platform in ('tiktok','instagram','youtube')),
    url                 text not null unique,
    thumbnail           text,
    creator_name        text not null,
    creator_username    text not null,
    caption             text not null default '',
    hashtags            text[] not null default '{}',
    niche               text not null,
    views               bigint not null default 0,
    likes               bigint not null default 0,
    comments            bigint not null default 0,
    shares              bigint not null default 0,
    saves               bigint,
    engagement_rate     double precision not null default 0,
    posted_at           timestamptz not null,
    duration_seconds    integer not null default 0,

    -- AI Analysis
    hook_text           text not null default '',
    hook_type           text not null,
    hook_breakdown      text not null default '',
    content_structure   text not null default '',
    content_category    text not null check (content_category in ('education','motivation','storytelling','tutorial','entertainment')),
    pattern_tags        text[] not null default '{}',
    retention_drivers   text[] not null default '{}',
    format              text not null default '',
    call_to_action      text not null default '',

    -- Scoring
    virality_score      smallint not null default 0 check (virality_score between 0 and 100),
    why_it_worked       text not null default '',

    -- Metadata
    detected_at         timestamptz not null default now(),
    source              text not null check (source in ('viral_radar','manual','trending'))
);

create index if not exists idx_library_platform on viral_library_posts(platform);
create index if not exists idx_library_niche on viral_library_posts(niche);
create index if not exists idx_library_score on viral_library_posts(virality_score desc);
create index if not exists idx_library_detected on viral_library_posts(detected_at desc);
create index if not exists idx_library_category on viral_library_posts(content_category);

-- ─────────────────────────────────────────────────────────────
-- 2. SAVED INSPIRATIONS
-- Saves viral posts, hooks, or formats per user.
-- ─────────────────────────────────────────────────────────────
create table if not exists saved_inspirations (
    id          uuid primary key default uuid_generate_v4(),
    user_id     uuid not null references auth.users(id) on delete cascade,
    type        text not null check (type in ('post','hook','format')),
    item_id     text not null,    -- post id, hook text hash, etc.
    data        jsonb not null default '{}',
    saved_at    timestamptz not null default now(),

    unique (user_id, item_id)
);

create index if not exists idx_saved_user on saved_inspirations(user_id, saved_at desc);

-- ─────────────────────────────────────────────────────────────
-- 3. ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────
alter table viral_library_posts enable row level security;
alter table saved_inspirations enable row level security;

-- Viral library posts: public read
create policy "Anyone can read library posts"
    on viral_library_posts for select using (true);

create policy "Service role manages library posts"
    on viral_library_posts for all
    using (auth.role() = 'service_role');

-- Saved inspirations: private per user
create policy "Users manage own saved inspirations"
    on saved_inspirations for all
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);
