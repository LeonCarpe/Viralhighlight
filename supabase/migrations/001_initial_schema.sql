-- ViralHighlight initial schema
-- Run this in your Supabase SQL editor or via `supabase db push`

-- ── Profiles ────────────────────────────────────────────────────────────────
-- Extends Supabase auth.users with app-level data
create table if not exists public.profiles (
    id            uuid primary key references auth.users(id) on delete cascade,
    email         text not null,
    name          text,
    avatar_url    text,
    plan          text not null default 'free' check (plan in ('free', 'pro')),
    stripe_customer_id text unique,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
    on public.profiles for select
    using (auth.uid() = id);

create policy "Users can update own profile"
    on public.profiles for update
    using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    insert into public.profiles (id, email, name, avatar_url)
    values (
        new.id,
        new.email,
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'avatar_url'
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- ── Subscriptions ────────────────────────────────────────────────────────────
create table if not exists public.subscriptions (
    id                      uuid primary key default gen_random_uuid(),
    user_id                 uuid not null references public.profiles(id) on delete cascade,
    stripe_subscription_id  text unique,
    stripe_customer_id      text,
    plan                    text not null default 'free' check (plan in ('free', 'pro')),
    status                  text not null default 'active',
    current_period_start    timestamptz,
    current_period_end      timestamptz,
    created_at              timestamptz not null default now(),
    updated_at              timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

create policy "Users can view own subscription"
    on public.subscriptions for select
    using (auth.uid() = user_id);

-- ── Saved Posts (Inspiration Library) ───────────────────────────────────────
create table if not exists public.saved_posts (
    id          uuid primary key default gen_random_uuid(),
    user_id     uuid not null references public.profiles(id) on delete cascade,
    platform    text not null,           -- tiktok, instagram, youtube, twitter
    post_url    text,
    caption     text,
    thumbnail   text,
    author      text,
    likes       bigint default 0,
    views       bigint default 0,
    viral_score int default 0,
    tags        text[] default '{}',
    notes       text,
    created_at  timestamptz not null default now()
);

alter table public.saved_posts enable row level security;

create policy "Users can manage own saved posts"
    on public.saved_posts for all
    using (auth.uid() = user_id);

create index if not exists saved_posts_user_id_idx on public.saved_posts(user_id);

-- ── Tracked Accounts (Viral Radar) ──────────────────────────────────────────
create table if not exists public.tracked_accounts (
    id          uuid primary key default gen_random_uuid(),
    user_id     uuid not null references public.profiles(id) on delete cascade,
    platform    text not null,
    handle      text not null,
    display_name text,
    avatar_url  text,
    followers   bigint default 0,
    is_active   boolean default true,
    created_at  timestamptz not null default now(),
    unique (user_id, platform, handle)
);

alter table public.tracked_accounts enable row level security;

create policy "Users can manage own tracked accounts"
    on public.tracked_accounts for all
    using (auth.uid() = user_id);

-- ── Usage Tracking (rate limiting) ──────────────────────────────────────────
create table if not exists public.usage_log (
    id          uuid primary key default gen_random_uuid(),
    user_id     uuid not null references public.profiles(id) on delete cascade,
    action      text not null,   -- generate, save, analyze
    tool        text,
    created_at  timestamptz not null default now()
);

alter table public.usage_log enable row level security;

create policy "Users can insert own usage"
    on public.usage_log for insert
    with check (auth.uid() = user_id);

create policy "Users can view own usage"
    on public.usage_log for select
    using (auth.uid() = user_id);

create index if not exists usage_log_user_date_idx on public.usage_log(user_id, created_at);

-- ── Updated_at trigger ───────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger set_profiles_updated_at
    before update on public.profiles
    for each row execute procedure public.set_updated_at();

create trigger set_subscriptions_updated_at
    before update on public.subscriptions
    for each row execute procedure public.set_updated_at();
