-- ============================================================
-- Viral Radar — Database Schema
-- ============================================================
-- Run this migration in your Supabase SQL editor or via CLI:
--   supabase db push
-- ============================================================

-- Enable UUID extension (usually already enabled on Supabase)
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- 1. TRACKED ACCOUNTS
-- Creators the user wants to monitor across platforms.
-- ─────────────────────────────────────────────────────────────
create table if not exists tracked_accounts (
    id              uuid primary key default uuid_generate_v4(),
    user_id         uuid not null references auth.users(id) on delete cascade,
    platform        text not null check (platform in ('tiktok','instagram','youtube','twitter')),
    handle          text not null,          -- e.g. @garyvee
    display_name    text not null,
    avatar_url      text,
    profile_url     text not null,
    follower_count  bigint,
    is_active       boolean not null default true,
    added_at        timestamptz not null default now(),
    last_scanned_at timestamptz,

    -- One handle per platform per user
    unique (user_id, platform, handle)
);

create index if not exists idx_tracked_accounts_user on tracked_accounts(user_id);
create index if not exists idx_tracked_accounts_active on tracked_accounts(user_id, is_active);

-- ─────────────────────────────────────────────────────────────
-- 2. POSTS
-- Individual posts from tracked accounts.
-- ─────────────────────────────────────────────────────────────
create table if not exists posts (
    id                  uuid primary key default uuid_generate_v4(),
    account_id          uuid not null references tracked_accounts(id) on delete cascade,
    platform            text not null,
    post_url            text not null unique,
    thumbnail_url       text,
    caption             text not null default '',
    hashtags            text[] not null default '{}',
    views               bigint not null default 0,
    likes               bigint not null default 0,
    comments            bigint not null default 0,
    shares              bigint not null default 0,
    saves               bigint,
    posted_at           timestamptz not null,
    scanned_at          timestamptz not null default now(),
    viral_score         smallint check (viral_score between 0 and 100),
    viral_status        text check (viral_status in ('normal','rising','viral','high_viral')),
    is_detected_viral   boolean not null default false
);

create index if not exists idx_posts_account on posts(account_id, posted_at desc);
create index if not exists idx_posts_viral on posts(is_detected_viral, viral_score desc);
create index if not exists idx_posts_scanned on posts(scanned_at desc);

-- ─────────────────────────────────────────────────────────────
-- 3. ACCOUNT BASELINES
-- Rolling averages per account (last 20–30 posts).
-- Updated by the cron job each time a new scan runs.
-- ─────────────────────────────────────────────────────────────
create table if not exists account_baselines (
    account_id              uuid primary key references tracked_accounts(id) on delete cascade,
    avg_views               double precision not null default 0,
    avg_likes               double precision not null default 0,
    avg_comments            double precision not null default 0,
    avg_shares              double precision not null default 0,
    avg_engagement_rate     double precision not null default 0,
    posts_analyzed          integer not null default 0,
    calculated_at           timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 4. AI INSIGHTS
-- GPT-4o-mini analysis for viral posts.
-- ─────────────────────────────────────────────────────────────
create table if not exists ai_insights (
    id                      uuid primary key default uuid_generate_v4(),
    post_id                 uuid not null references posts(id) on delete cascade,
    hook_breakdown          text not null default '',
    content_structure       text not null default '',
    storytelling_pattern    text not null default '',
    why_viral               text not null default '',
    generated_at            timestamptz not null default now(),

    unique (post_id)  -- One insight per post
);

-- ─────────────────────────────────────────────────────────────
-- 5. EMERGING TRENDS
-- Cross-account patterns detected by the trend engine.
-- ─────────────────────────────────────────────────────────────
create table if not exists emerging_trends (
    id                  uuid primary key default uuid_generate_v4(),
    name                text not null,
    description         text not null default '',
    common_hook         text not null default '',
    content_format      text not null default '',
    popular_niches      text[] not null default '{}',
    platforms           text[] not null default '{}',
    post_count          integer not null default 0,
    avg_viral_score     double precision not null default 0,
    first_detected_at   timestamptz not null default now(),
    last_seen_at        timestamptz not null default now(),
    example_post_ids    uuid[] not null default '{}',
    is_active           boolean not null default true
);

create index if not exists idx_trends_active on emerging_trends(is_active, avg_viral_score desc);

-- ─────────────────────────────────────────────────────────────
-- 6. TREND <-> POST JUNCTION
-- Maps viral posts to trends they contribute to.
-- ─────────────────────────────────────────────────────────────
create table if not exists trend_posts (
    trend_id    uuid references emerging_trends(id) on delete cascade,
    post_id     uuid references posts(id) on delete cascade,
    added_at    timestamptz not null default now(),
    primary key (trend_id, post_id)
);

-- ─────────────────────────────────────────────────────────────
-- 7. VIRAL ALERTS
-- Notifications sent to users when viral content is detected.
-- ─────────────────────────────────────────────────────────────
create table if not exists viral_alerts (
    id                  uuid primary key default uuid_generate_v4(),
    user_id             uuid not null references auth.users(id) on delete cascade,
    type                text not null check (type in ('viral_post','high_viral','emerging_trend','early_viral')),
    title               text not null,
    description         text not null default '',
    related_post_id     uuid references posts(id) on delete set null,
    related_trend_id    uuid references emerging_trends(id) on delete set null,
    is_read             boolean not null default false,
    created_at          timestamptz not null default now()
);

create index if not exists idx_alerts_user on viral_alerts(user_id, created_at desc);
create index if not exists idx_alerts_unread on viral_alerts(user_id, is_read) where not is_read;

-- ─────────────────────────────────────────────────────────────
-- 8. CONVENIENCE VIEW — Viral Posts with Account & Insight
-- ─────────────────────────────────────────────────────────────
create or replace view viral_posts_view as
select
    p.*,
    ta.user_id,
    ta.handle,
    ta.display_name,
    ta.avatar_url,
    ta.platform as account_platform,
    ai.hook_breakdown,
    ai.content_structure,
    ai.storytelling_pattern,
    ai.why_viral
from posts p
join tracked_accounts ta on p.account_id = ta.id
left join ai_insights ai on ai.post_id = p.id
where p.is_detected_viral = true;

-- ─────────────────────────────────────────────────────────────
-- 9. ROW LEVEL SECURITY (RLS)
-- Users can only see data belonging to them.
-- ─────────────────────────────────────────────────────────────
alter table tracked_accounts enable row level security;
alter table posts enable row level security;
alter table account_baselines enable row level security;
alter table ai_insights enable row level security;
alter table emerging_trends enable row level security;
alter table viral_alerts enable row level security;

-- Tracked Accounts policies
create policy "Users manage own accounts"
    on tracked_accounts for all
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

-- Posts policies (accessible via account ownership)
create policy "Users view own posts"
    on posts for select
    using (
        account_id in (
            select id from tracked_accounts where user_id = auth.uid()
        )
    );

create policy "Service role manages posts"
    on posts for all
    using (auth.role() = 'service_role');

-- Account baselines (same as posts)
create policy "Users view own baselines"
    on account_baselines for select
    using (
        account_id in (
            select id from tracked_accounts where user_id = auth.uid()
        )
    );

create policy "Service role manages baselines"
    on account_baselines for all
    using (auth.role() = 'service_role');

-- AI Insights (accessible via post → account → user)
create policy "Users view own insights"
    on ai_insights for select
    using (
        post_id in (
            select p.id from posts p
            join tracked_accounts ta on p.account_id = ta.id
            where ta.user_id = auth.uid()
        )
    );

create policy "Service role manages insights"
    on ai_insights for all
    using (auth.role() = 'service_role');

-- Emerging Trends (public read — trends are system-wide)
create policy "Anyone can read trends"
    on emerging_trends for select using (true);

create policy "Service role manages trends"
    on emerging_trends for all
    using (auth.role() = 'service_role');

-- Viral Alerts (private per user)
create policy "Users manage own alerts"
    on viral_alerts for all
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- 10. VERCEL CRON CONFIGURATION REMINDER
-- Add to vercel.json:
-- {
--   "crons": [
--     { "path": "/api/cron/viral-scan", "schedule": "0 * * * *" }
--   ]
-- }
-- And set environment variable: CRON_SECRET=<random-secret>
-- ─────────────────────────────────────────────────────────────
