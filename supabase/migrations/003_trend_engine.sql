-- ============================================================
-- Trend Discovery Engine — Database Schema
-- ============================================================
-- Run after 002_viral_library.sql
-- ============================================================

-- ─────────────────────────────────────────────────────────────
-- 1. TREND SNAPSHOTS
-- Persists the output of each analysis run for audit and history
-- ─────────────────────────────────────────────────────────────
create table if not exists trend_snapshots (
    id              uuid primary key default uuid_generate_v4(),
    analyzed_at     timestamptz not null default now(),
    posts_analyzed  integer not null default 0,
    total_trends    integer not null default 0,
    strong_trends   integer not null default 0,
    emerging_trends integer not null default 0,
    report_json     jsonb not null default '{}'
);

create index if not exists idx_snapshots_analyzed on trend_snapshots(analyzed_at desc);

-- ─────────────────────────────────────────────────────────────
-- 2. HOOK TRENDS (persisted signals)
-- ─────────────────────────────────────────────────────────────
create table if not exists hook_trends (
    id                  text primary key,
    template            text not null,
    description         text not null default '',
    why_it_works        text not null default '',
    examples            text[] not null default '{}',
    post_ids            text[] not null default '{}',
    platforms           text[] not null default '{}',
    niches              text[] not null default '{}',
    avg_viral_score     smallint not null default 0,
    avg_engagement_rate double precision not null default 0,
    total_views         bigint not null default 0,
    post_count          integer not null default 0,
    trend_score         smallint not null default 0,
    status              text not null check (status in ('monitoring','emerging','strong')),
    growth_rate         integer not null default 0,
    first_seen_at       timestamptz not null default now(),
    last_seen_at        timestamptz not null default now(),
    updated_at          timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 3. FORMAT TRENDS
-- ─────────────────────────────────────────────────────────────
create table if not exists format_trends (
    id                  text primary key,
    name                text not null,
    description         text not null default '',
    why_it_works        text not null default '',
    formats             text[] not null default '{}',
    post_ids            text[] not null default '{}',
    platforms           text[] not null default '{}',
    niches              text[] not null default '{}',
    avg_viral_score     smallint not null default 0,
    avg_engagement_rate double precision not null default 0,
    total_views         bigint not null default 0,
    post_count          integer not null default 0,
    trend_score         smallint not null default 0,
    status              text not null check (status in ('monitoring','emerging','strong')),
    growth_rate         integer not null default 0,
    updated_at          timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 4. TOPIC TRENDS
-- ─────────────────────────────────────────────────────────────
create table if not exists topic_trends (
    id                  text primary key,
    topic               text not null,
    description         text not null default '',
    keywords            text[] not null default '{}',
    post_ids            text[] not null default '{}',
    platforms           text[] not null default '{}',
    niches              text[] not null default '{}',
    avg_viral_score     smallint not null default 0,
    avg_engagement_rate double precision not null default 0,
    total_views         bigint not null default 0,
    post_count          integer not null default 0,
    trend_score         smallint not null default 0,
    status              text not null check (status in ('monitoring','emerging','strong')),
    growth_rate         integer not null default 0,
    related_hashtags    text[] not null default '{}',
    updated_at          timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 5. OVERALL (COMBINED) TRENDS
-- ─────────────────────────────────────────────────────────────
create table if not exists detected_trends (
    id                  text primary key,
    name                text not null,
    description         text not null default '',
    trend_type          text not null check (trend_type in ('hook','format','topic','combined')),
    trend_score         smallint not null default 0,
    status              text not null check (status in ('monitoring','emerging','strong')),
    post_count          integer not null default 0,
    post_ids            text[] not null default '{}',
    avg_engagement_rate double precision not null default 0,
    total_views         bigint not null default 0,
    niches              text[] not null default '{}',
    platforms           text[] not null default '{}',
    top_hooks           text[] not null default '{}',
    top_formats         text[] not null default '{}',
    top_hashtags        text[] not null default '{}',
    first_seen_at       timestamptz not null default now(),
    last_seen_at        timestamptz not null default now(),
    growth_rate         integer not null default 0,
    why_emerging        text not null default '',
    actionable_insight  text not null default '',
    updated_at          timestamptz not null default now()
);

create index if not exists idx_detected_score on detected_trends(trend_score desc);
create index if not exists idx_detected_status on detected_trends(status);

-- ─────────────────────────────────────────────────────────────
-- 6. ROW LEVEL SECURITY
-- All trend data is public read; only service role can write
-- ─────────────────────────────────────────────────────────────
alter table trend_snapshots   enable row level security;
alter table hook_trends        enable row level security;
alter table format_trends      enable row level security;
alter table topic_trends       enable row level security;
alter table detected_trends    enable row level security;

create policy "Anyone can read trend data"
    on trend_snapshots   for select using (true);
create policy "Anyone can read hook trends"
    on hook_trends        for select using (true);
create policy "Anyone can read format trends"
    on format_trends      for select using (true);
create policy "Anyone can read topic trends"
    on topic_trends       for select using (true);
create policy "Anyone can read detected trends"
    on detected_trends    for select using (true);

create policy "Service role manages trend snapshots"
    on trend_snapshots   for all using (auth.role() = 'service_role');
create policy "Service role manages hook trends"
    on hook_trends        for all using (auth.role() = 'service_role');
create policy "Service role manages format trends"
    on format_trends      for all using (auth.role() = 'service_role');
create policy "Service role manages topic trends"
    on topic_trends       for all using (auth.role() = 'service_role');
create policy "Service role manages detected trends"
    on detected_trends    for all using (auth.role() = 'service_role');

-- ─────────────────────────────────────────────────────────────
-- 7. CRON TRIGGER (Vercel Cron)
-- Add to vercel.json:
-- {
--   "crons": [
--     { "path": "/api/cron/viral-scan", "schedule": "0 * * * *" },
--     { "path": "/api/cron/trend-analysis", "schedule": "0 */6 * * *" }
--   ]
-- }
-- ─────────────────────────────────────────────────────────────
